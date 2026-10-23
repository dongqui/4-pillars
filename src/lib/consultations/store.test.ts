import { describe, it, expect } from "vitest";
import {
  toConsultationRow,
  toMessageRow,
  createConsultation,
  getConsultation,
  listConsultations,
  appendMessage,
  commitTurn,
  setTicketSpent,
  type SqlClient,
} from "./store";

/** 호출된 SQL과 바인딩 값을 기록하는 가짜 클라이언트. 응답은 순서대로 꺼내 쓴다. */
function fakeClient(...responses: Record<string, unknown>[][]) {
  const calls: { sql: string; values: unknown[] }[] = [];
  let i = 0;
  const client: SqlClient = (strings, ...values) => {
    calls.push({ sql: strings.join("?"), values });
    return Promise.resolve(responses[i++] ?? []);
  };
  return { client, calls };
}

const dbConsultation = {
  id: 7,
  user_id: 3,
  profile_id: 12,
  status: "open",
  turns_used: 2,
  turn_limit: 10,
  title: "직장에서의 답답함",
  ticket_spent: true,
  created_at: "2026-08-17T00:00:00.000Z",
  closed_at: null,
};

const dbMessage = {
  id: 41,
  role: "counselor",
  bubbles: ["첫 마디예요", "두 번째 마디예요"],
  suggestions: ["그럼 지금 옮겨도 될까요?", "아직 준비가 안 됐어요"],
  crisis: false,
  asks_user: true,
  turn_no: 2,
  created_at: "2026-08-17T00:01:00.000Z",
};

describe("toConsultationRow", () => {
  it("숫자 id 를 문자열로 바꾼다", () => {
    const row = toConsultationRow(dbConsultation);
    expect(row.id).toBe("7");
    expect(row.userId).toBe("3");
    expect(row.profileId).toBe("12");
  });

  it("프로필이 지워진 상담은 profileId 가 null 이다", () => {
    const row = toConsultationRow({ ...dbConsultation, profile_id: null });
    expect(row.profileId).toBeNull();
  });

  it("모르는 status 는 closed 로 본다 — 열린 것으로 잘못 보면 공짜 턴이 열린다", () => {
    const row = toConsultationRow({ ...dbConsultation, status: "weird" });
    expect(row.status).toBe("closed");
  });

  it("ticket_spent 를 boolean 으로 읽는다", () => {
    expect(toConsultationRow(dbConsultation).ticketSpent).toBe(true);
    expect(toConsultationRow({ ...dbConsultation, ticket_spent: false }).ticketSpent).toBe(false);
  });
});

describe("toMessageRow", () => {
  it("jsonb 배열을 string[] 로 읽는다", () => {
    const row = toMessageRow(dbMessage);
    expect(row.bubbles).toEqual(["첫 마디예요", "두 번째 마디예요"]);
    expect(row.suggestions).toEqual(["그럼 지금 옮겨도 될까요?", "아직 준비가 안 됐어요"]);
    expect(row.crisis).toBe(false);
  });

  it("드라이버가 jsonb 를 문자열로 주는 경우에도 배열로 읽는다", () => {
    const row = toMessageRow({ ...dbMessage, bubbles: '["하나"]', suggestions: null });
    expect(row.bubbles).toEqual(["하나"]);
    expect(row.suggestions).toBeNull();
  });

  it("배열이 아닌 값이 오면 빈 배열로 떨어뜨린다", () => {
    const row = toMessageRow({ ...dbMessage, bubbles: 42 });
    expect(row.bubbles).toEqual([]);
  });

  it("asks_user 를 boolean 으로 읽는다", () => {
    expect(toMessageRow(dbMessage).asksUser).toBe(true);
    expect(toMessageRow({ ...dbMessage, asks_user: false }).asksUser).toBe(
      false,
    );
  });

  // 여기서 `=== true` 로 접으면 옛 행이 전부 "되묻지 않았다" 가 되어, 물음표
  // 짐작이 물러서서 답할 자리를 잃는다(prompt.ts 의 askedLastTurn).
  it("표시가 없는 옛 행은 false 가 아니라 null 이다", () => {
    expect(toMessageRow({ ...dbMessage, asks_user: null }).asksUser).toBeNull();
    // 컬럼이 없는 행은 드라이버가 그 키를 안 준다 — 속성 접근이 undefined 다.
    expect(toMessageRow({ ...dbMessage, asks_user: undefined }).asksUser).toBeNull();
  });
});

describe("getConsultation", () => {
  it("user_id 로 함께 걸러 남의 상담을 못 읽게 한다", async () => {
    const { client, calls } = fakeClient([dbConsultation]);
    const row = await getConsultation("3", "7", client);
    expect(row?.id).toBe("7");
    expect(calls[0].values).toEqual(["3", "7"]);
    expect(calls[0].sql).toContain("user_id");
  });

  it("없으면 null 이다", async () => {
    const { client } = fakeClient([]);
    expect(await getConsultation("3", "999", client)).toBeNull();
  });
});

describe("listConsultations", () => {
  it("진행 중인 상담을 위로 올리고 마지막 말풍선을 함께 읽는다", async () => {
    const { client, calls } = fakeClient([
      { ...dbConsultation, last_bubbles: ["지금 자리에서 답답한 게…"] },
    ]);
    const rows = await listConsultations("3", "12", client);
    expect(rows[0].lastBubble).toBe("지금 자리에서 답답한 게…");
    expect(calls[0].sql).toContain("status = 'open'");
  });

  it("상담사 답이 아직 없으면 lastBubble 은 null 이다", async () => {
    const { client } = fakeClient([{ ...dbConsultation, last_bubbles: null }]);
    const rows = await listConsultations("3", "12", client);
    expect(rows[0].lastBubble).toBeNull();
  });

  it("이용권이 안 쓰였고 한 턴도 없는 죽은 행은 거른다", async () => {
    const { client, calls } = fakeClient([{ ...dbConsultation, last_bubbles: null }]);
    await listConsultations("3", "12", client);
    expect(calls[0].sql).toContain("ticket_spent = false AND c.turns_used = 0");
  });

  // 프로필을 바꿔도 같은 목록이 서던 것이 이 변경의 이유다.
  it("프로필로 거른다", async () => {
    const { client, calls } = fakeClient([]);
    await listConsultations("3", "12", client);

    expect(calls[0].sql).toContain("c.profile_id =");
    expect(calls[0].values).toEqual(["3", "12"]);
  });

  // profile_id 는 NULL 일 수 있다(옛 행, 그리고 0012 의 ON DELETE SET NULL 이
  // 돈 행). 조건을 profile_id 하나로만 걸면 그 틈으로 남의 행이 섞인다.
  it("user_id 조건을 함께 남긴다", async () => {
    const { client, calls } = fakeClient([]);
    await listConsultations("3", "12", client);

    expect(calls[0].sql).toContain("c.user_id =");
  });
});

describe("createConsultation", () => {
  it("만든 행을 돌려준다", async () => {
    const { client, calls } = fakeClient([dbConsultation]);
    const row = await createConsultation(
      { userId: "3", profileId: "12", turnLimit: 10, locale: "ko" },
      client,
    );
    expect(row.id).toBe("7");
    expect(calls[0].values).toEqual(["3", "12", 10, "ko"]);
  });
});

describe("appendMessage", () => {
  it("사용자 발화는 말풍선 하나에 담기고 suggestions 는 null 이다", async () => {
    const { client, calls } = fakeClient([dbMessage]);
    await appendMessage(
      { consultationId: "7", role: "user", bubbles: ["회사가 힘들어요"], turnNo: 3 },
      client,
    );
    expect(calls[0].values[1]).toBe("user");
    expect(calls[0].values[2]).toBe(JSON.stringify(["회사가 힘들어요"]));
    expect(calls[0].values[3]).toBeNull();
  });

  it("상담사 답의 되묻기 표시를 함께 남긴다", async () => {
    const { client, calls } = fakeClient([dbMessage]);
    await appendMessage(
      {
        consultationId: "7",
        role: "counselor",
        bubbles: ["그렇군요"],
        suggestions: [],
        asksUser: true,
        turnNo: 3,
      },
      client,
    );
    expect(calls[0].sql).toContain("asks_user");
    expect(calls[0].values[5]).toBe(true);
  });

  it("사용자 발화는 표시를 남기지 않는다 — 되묻는 것은 상담사뿐이다", async () => {
    const { client, calls } = fakeClient([dbMessage]);
    await appendMessage(
      {
        consultationId: "7",
        role: "user",
        bubbles: ["회사가 힘들어요"],
        turnNo: 3,
      },
      client,
    );
    expect(calls[0].values[5]).toBeNull();
  });
});

describe("setTicketSpent", () => {
  it("ticket_spent 를 지정한 값으로 적는다", async () => {
    const { client, calls } = fakeClient([]);
    await setTicketSpent("7", true, client);
    expect(calls[0].values).toEqual([true, "7"]);
    expect(calls[0].sql).toContain("ticket_spent");
  });
});

describe("commitTurn", () => {
  it("턴 수와 토큰을 함께 올리고 상태를 적는다", async () => {
    const { client, calls } = fakeClient([{ ...dbConsultation, turns_used: 3 }]);
    const row = await commitTurn(
      {
        id: "7",
        expectedTurnsUsed: 2,
        turnsUsed: 3,
        status: "open",
        title: null,
        tokensIn: 1200,
        tokensOut: 300,
      },
      client,
    );
    expect(row?.turnsUsed).toBe(3);
    expect(calls[0].values).toEqual([3, "open", null, 1200, 300, "7", 2]);
  });

  it("닫는 턴이면 closed_at 을 채운다", async () => {
    const { client, calls } = fakeClient([
      { ...dbConsultation, status: "closed", closed_at: "2026-08-17T00:09:00.000Z" },
    ]);
    const row = await commitTurn(
      {
        id: "7",
        expectedTurnsUsed: 9,
        turnsUsed: 10,
        status: "closed",
        title: null,
        tokensIn: 1,
        tokensOut: 1,
      },
      client,
    );
    expect(row?.status).toBe("closed");
    expect(calls[0].sql).toContain("closed_at");
  });

  it("기대한 turns_used 와 다르면(동시 요청에 밀리면) 아무 행도 못 찾아 null 이다", async () => {
    const { client, calls } = fakeClient([]);
    const row = await commitTurn(
      {
        id: "7",
        expectedTurnsUsed: 2,
        turnsUsed: 3,
        status: "open",
        title: null,
        tokensIn: 1200,
        tokensOut: 300,
      },
      client,
    );
    expect(row).toBeNull();
    expect(calls[0].sql).toContain("turns_used =");
  });
});

describe("locale", () => {
  // 상담은 대화 한 건이 한 언어로 시작해 끝난다(스펙 §2).
  it("만들 때 locale 을 함께 넣는다", async () => {
    const { client, calls } = fakeClient([{ ...dbConsultation, locale: "ja" }]);
    const row = await createConsultation(
      { userId: "3", profileId: "12", turnLimit: 10, locale: "ja" },
      client,
    );
    expect(calls[0].values).toContain("ja");
    expect(row.locale).toBe("ja");
  });

  it("행의 모르는 locale 은 ko 로 물러선다", () => {
    expect(toConsultationRow({ ...dbConsultation, locale: "xx" }).locale).toBe("ko");
    expect(toConsultationRow(dbConsultation).locale).toBe("ko");
  });
});
