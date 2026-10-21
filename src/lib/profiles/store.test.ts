import { describe, it, expect } from "vitest";
import {
  CounterpartLimitError,
  MAX_TEMP_PROFILES,
  MAX_PROFILES,
  ProfileLimitError,
  countProfiles,
  createProfile,
  deleteProfile,
  getProfile,
  getProfileById,
  listProfiles,
  toProfileRow,
  type CreateProfileInput,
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

const dbRow = {
  id: 3,
  name: "김동진",
  gender: "male",
  calendar: "solar",
  is_leap_month: false,
  birth_year: 1990,
  birth_month: 10,
  birth_day: 25,
  time_known: true,
  birth_hour: 15,
  birth_minute: 20,
  birth_country: "KR",
  birth_region_id: "seoul",
  birth_time_zone: "Asia/Seoul",
  birth_longitude: 126.98,
  true_solar: true,
  created_at: "2026-07-31T00:00:00.000Z",
  is_unlocked: false,
  // 컬럼은 NOT NULL DEFAULT 'self' 라 실제 행에는 늘 값이 있다. 픽스처가 비워 두면
  // toKind 의 물러섬('temp')을 밟아, 여기서 테스트하려는 것과 다른 길이 돈다.
  kind: "saved",
};

const newProfile: CreateProfileInput = {
  name: "이정숙",
  gender: "female",
  calendar: "lunar",
  isLeapMonth: true,
  birth: { year: 1963, month: 4, day: 12 },
  timeKnown: false,
  time: null,
  birthPlace: null,
  trueSolar: true,
  kind: "saved",
};

describe("toProfileRow", () => {
  it("스네이크 케이스 컬럼을 뷰가 쓰는 모양으로 접는다", () => {
    expect(toProfileRow(dbRow)).toEqual({
      id: "3",
      name: "김동진",
      gender: "male",
      calendar: "solar",
      isLeapMonth: false,
      birth: { year: 1990, month: 10, day: 25 },
      timeKnown: true,
      time: { hour: 15, minute: 20 },
      birthPlace: { country: "KR", regionId: "seoul", timeZone: "Asia/Seoul", longitude: 126.98 },
      trueSolar: true,
      createdAt: "2026-07-31T00:00:00.000Z",
      isUnlocked: false,
      kind: "saved",
      deletedAt: null,
    });
  });

  // getProfileById 는 지워진 행도 돌려준다. 그 행으로 이용권을 쓰는 생성을 막으려면
  // 호출부가 "지워졌는가" 를 알아야 한다 — 이 필드가 그 유일한 통로다.
  it("deleted_at 이 있으면 deletedAt 으로 옮긴다", () => {
    const row = toProfileRow({ ...dbRow, deleted_at: "2026-10-02T08:00:00.000Z" });
    expect(row.deletedAt).toBe("2026-10-02T08:00:00.000Z");
  });

  it("time_known 이 false 면 시각 컬럼이 남아 있어도 time 은 null", () => {
    const row = toProfileRow({ ...dbRow, time_known: false });
    expect(row.timeKnown).toBe(false);
    expect(row.time).toBeNull();
  });

  it("출생지를 건너뛴 행은 birthPlace 가 null", () => {
    const row = toProfileRow({
      ...dbRow,
      birth_country: null,
      birth_region_id: null,
      birth_time_zone: null,
      birth_longitude: null,
    });
    expect(row.birthPlace).toBeNull();
  });

  it("타임존 컬럼이 없는 옛 행은 country/region_id 로 역산한다", () => {
    const row = toProfileRow({
      ...dbRow,
      birth_country: "JP",
      birth_region_id: "tokyo",
      birth_time_zone: null,
      birth_longitude: null,
    });
    expect(row.birthPlace).toEqual({
      country: "JP",
      regionId: "tokyo",
      timeZone: "Asia/Tokyo",
      longitude: 139.69,
    });
  });

  it("역산할 수 없는 옛 행(빠진 regionId)은 birthPlace null", () => {
    const row = toProfileRow({
      ...dbRow,
      birth_country: "JP",
      birth_region_id: "gone",
      birth_time_zone: null,
      birth_longitude: null,
    });
    expect(row.birthPlace).toBeNull();
  });

  it("타임존 컬럼이 있으면 지역 목록보다 저장된 값이 우선이다", () => {
    const row = toProfileRow({
      ...dbRow,
      birth_country: "JP",
      birth_region_id: "gone",
      birth_time_zone: "Asia/Tokyo",
      birth_longitude: 139.69,
    });
    expect(row.birthPlace).toEqual({
      country: "JP",
      regionId: "gone",
      timeZone: "Asia/Tokyo",
      longitude: 139.69,
    });
  });

  it("타임존 모양 행(지역 목록 없는 나라)은 regionId·longitude 가 null", () => {
    const row = toProfileRow({
      ...dbRow,
      birth_country: "GB",
      birth_region_id: null,
      birth_time_zone: "Europe/London",
      birth_longitude: null,
    });
    expect(row.birthPlace).toEqual({
      country: "GB",
      regionId: null,
      timeZone: "Europe/London",
      longitude: null,
    });
  });
});

describe("listProfiles", () => {
  it("권한이 조인되면 isUnlocked 가 true", async () => {
    const { client } = fakeClient([{ ...dbRow, is_unlocked: true }]);
    // 'all' — 이 테스트는 kind 필터링이 아니라 isUnlocked 파생을 본다.
    const rows = await listProfiles("7", client);

    expect(rows).toHaveLength(1);
    expect(rows[0].isUnlocked).toBe(true);
  });

  it("purchases 가 아니라 entitlements 를 조인한다 — 권한의 출처는 이용권 사용이다", async () => {
    const { client, calls } = fakeClient([]);
    await listProfiles("7", client);
    expect(calls[0].sql).toContain("LEFT JOIN entitlements");
    expect(calls[0].sql).not.toContain("purchases");
    expect(calls[0].sql).toContain("'full_report'");
  });

  it("subject_key 는 프로필 id 를 문자열로 맞춘 값이다 — text 컬럼과 bigint 를 그냥 비교하면 터진다", async () => {
    const { client, calls } = fakeClient([]);
    await listProfiles("7", client);
    expect(calls[0].sql).toContain("p.id::text");
  });

  it("프로필이 없으면 빈 배열", async () => {
    const { client } = fakeClient([]);
    expect(await listProfiles("7", client)).toEqual([]);
  });

  // 지워진 프로필이 셀렉터에 다시 서면 안 된다. 조건을 호출부마다 적지 않고
  // store 안에 두는 이유가 이것이다 — 서른 곳 중 한 곳이 빠지면 그 한 곳이 샌다.
  it("지워진 프로필을 뺀다", async () => {
    const { client, calls } = fakeClient([]);
    await listProfiles("7", client);
    expect(calls[0].sql).toContain("deleted_at IS NULL");
  });
});

describe("countProfiles", () => {
  it("count 결과를 숫자로 반환", async () => {
    const { client, calls } = fakeClient([{ n: 2 }]);
    expect(await countProfiles("7", "saved", client)).toBe(2);
    expect(calls[0].sql).toContain("FROM profiles");
    // WHERE user_id 가 빠지면 전체 유저의 프로필을 세게 되어 개수 한도가
    // 계정별이 아니라 전역이 되어버린다 — 그 회귀를 여기서 잡는다.
    expect(calls[0].sql).toContain("WHERE user_id");
    expect(calls[0].values).toEqual(["7", "saved"]);
  });

  // MAX_PROFILES 20 이 지운 사람까지 세면, 스무 명을 지운 계정이 한 명도 더 못 만든다.
  it("지워진 프로필을 안 센다", async () => {
    const { client, calls } = fakeClient([{ n: 2 }]);
    await countProfiles("7", "saved", client);
    expect(calls[0].sql).toContain("deleted_at IS NULL");
  });
});

describe("createProfile", () => {
  it("한도 미만이면 INSERT 하고 id 를 문자열로 반환", async () => {
    const { client, calls } = fakeClient([{ n: 1 }], [{ id: 42 }]);
    expect(await createProfile("7", newProfile, client)).toEqual({ id: "42" });

    expect(calls[1].sql).toContain("INSERT INTO profiles");
    // 17개 위치 바인딩 전부를 컬럼 순서대로 고정한다 — toContain(null)처럼 위치를
    // 안 가리면 birth_hour/birth_country 같은 컬럼이 뒤바뀌어도 테스트가 안 잡는다.
    // 순서는 store.ts의 INSERT 컬럼 목록과 동일하다:
    // user_id, name, gender, calendar, is_leap_month,
    // birth_year, birth_month, birth_day,
    // time_known, birth_hour, birth_minute,
    // birth_country, birth_region_id, birth_time_zone, birth_longitude, true_solar, kind
    expect(calls[1].values).toEqual([
      "7",
      "이정숙",
      "female",
      "lunar",
      true,
      1963,
      4,
      12,
      false,
      null,
      null,
      null,
      null,
      null,
      null,
      true,
      "saved",
    ]);
  });

  it("지역 출생지는 타임존·경도를 풀어서 같이 적는다", async () => {
    const { client, calls } = fakeClient([{ n: 1 }], [{ id: 43 }]);
    await createProfile(
      "7",
      { ...newProfile, timeKnown: true, time: { hour: 9, minute: 0 }, birthPlace: { country: "JP", regionId: "tokyo" } },
      client,
    );
    expect(calls[1].values.slice(11, 15)).toEqual(["JP", "tokyo", "Asia/Tokyo", 139.69]);
  });

  it("그 외 출생지는 타임존만 적고 지역·경도는 null", async () => {
    const { client, calls } = fakeClient([{ n: 1 }], [{ id: 44 }]);
    await createProfile(
      "7",
      { ...newProfile, timeKnown: true, time: { hour: 9, minute: 0 }, birthPlace: { country: "GB", timeZone: "Europe/London" } },
      client,
    );
    expect(calls[1].values.slice(11, 15)).toEqual(["GB", null, "Europe/London", null]);
  });

  it("지역 목록에 없는 출생지는 INSERT 하지 않고 던진다", async () => {
    const { client, calls } = fakeClient([{ n: 1 }], [{ id: 45 }]);
    await expect(
      createProfile("7", { ...newProfile, birthPlace: { country: "KR", regionId: "atlantis" } }, client),
    ).rejects.toThrow("알 수 없는 출생지");
    expect(calls).toHaveLength(1);
  });

  it("한도에 도달하면 ProfileLimitError 를 던지고 INSERT 하지 않는다", async () => {
    const { client, calls } = fakeClient([{ n: MAX_PROFILES }]);
    await expect(createProfile("7", newProfile, client)).rejects.toBeInstanceOf(ProfileLimitError);
    expect(calls).toHaveLength(1);
  });

  // 궁합 상대는 내 사주 한도와 따로 센다. 세지 않고 두면 한 계정이 영구 행을 끝없이 쌓는다.
  it("궁합 상대는 목록에 서지 않는 행만 센다 — 내 사주 20개와 섞이지 않는다", async () => {
    const { client, calls } = fakeClient([{ n: 30 }], [{ id: 42 }]);
    await createProfile("7", { ...newProfile, kind: "temp" }, client);

    expect(calls[0].values).toEqual(["7", "temp"]);
    // 30 은 MAX_PROFILES 를 넘지만 MAX_TEMP_PROFILES 안이라 그대로 들어간다.
    expect(calls[1].sql).toContain("INSERT INTO profiles");
  });

  // 보이지 않는 행이 내 사주 20칸을 먹으면, 사용자는 카드 몇 장을 보면서
  // "다 찼다" 는 안내를 받고 지울 대상을 찾지 못한다.
  it("'temp' 는 목록 한도가 아니라 자원 상한 쪽에서 센다", async () => {
    const { client, calls } = fakeClient([{ n: 30 }], [{ id: 42 }]);
    await createProfile("7", { ...newProfile, kind: "temp" }, client);

    expect(calls[0].values).toEqual(["7", "temp"]);
    expect(calls[1].values.at(-1)).toBe("temp");
  });

  it("궁합 상대 상한에 도달하면 CounterpartLimitError 를 던지고 INSERT 하지 않는다", async () => {
    const { client, calls } = fakeClient([{ n: MAX_TEMP_PROFILES }]);
    await expect(
      createProfile("7", { ...newProfile, kind: "temp" }, client),
    ).rejects.toBeInstanceOf(CounterpartLimitError);
    expect(calls).toHaveLength(1);
  });

  it("내 사주는 'other' 가 몇이든 자기 카운터만 본다", async () => {
    const { client, calls } = fakeClient([{ n: 1 }], [{ id: 42 }]);
    await createProfile("7", newProfile, client);
    expect(calls[0].values).toEqual(["7", "saved"]);
  });
});

describe("getProfile", () => {
  it("행이 있으면 ProfileRow 로 접는다", async () => {
    const { client, calls } = fakeClient([{ ...dbRow, is_unlocked: true }]);
    const row = await getProfile("7", "3", client);

    expect(row?.id).toBe("3");
    expect(row?.isUnlocked).toBe(true);
    expect(calls[0].sql).toContain("LEFT JOIN entitlements");
  });

  // id 만으로 찾으면 쿼리 파라미터를 증가시켜 남의 생년월일을 읽을 수 있다.
  // 이 회귀를 여기서 잡는다.
  it("user_id 를 함께 필터한다", async () => {
    const { client, calls } = fakeClient([]);
    await getProfile("7", "3", client);

    expect(calls[0].sql).toContain("p.user_id");
    // 바인딩 순서는 템플릿에 나타난 순서다 — feature 는 리터럴이라 바인딩되지 않고, id → user_id 순서만 남는다.
    expect(calls[0].values).toEqual(["3", "7"]);
  });

  it("행이 없으면 null — 없는 프로필과 남의 프로필을 구분하지 않는다", async () => {
    const { client } = fakeClient([]);
    expect(await getProfile("7", "3", client)).toBeNull();
  });

  // 새 상담·새 흐름·새 궁합을 여는 길이다. 지워진 사람으로 이용권이 나가면 안 된다.
  it("지워진 프로필을 뺀다", async () => {
    const { client, calls } = fakeClient([]);
    await getProfile("7", "3", client);
    expect(calls[0].sql).toContain("deleted_at IS NULL");
  });
});

describe("getProfileById", () => {
  // 이미 산 리포트의 주인을 읽는 자리다. 여기까지 지워진 행을 가리면 프로필을
  // 지운 순간 /flow/[id] 와 /match/[id] 가 notFound 로 떨어져, 돈 주고 산 물건이
  // 사라진다.
  it("지워진 프로필도 돌려준다", async () => {
    const { client, calls } = fakeClient([{ ...dbRow, is_unlocked: false }]);
    expect(await getProfileById("7", "3", client)).not.toBeNull();
    expect(calls[0].sql).not.toContain("deleted_at");
  });

  // getProfile 과 같은 이유로 user_id 를 함께 건다 — id 만으로 찾으면 파라미터를
  // 올려가며 남의 생년월일을 읽을 수 있다.
  it("user_id 를 함께 필터한다", async () => {
    const { client, calls } = fakeClient([]);
    expect(await getProfileById("7", "3", client)).toBeNull();
    expect(calls[0].sql).toContain("p.user_id");
    expect(calls[0].values).toEqual(["3", "7"]);
  });
});

describe("kind", () => {
  it("목록은 저장한 사람만 준다 — 'temp' 는 어디에도 뜨지 않는다", async () => {
    const { client, calls } = fakeClient([]);
    await listProfiles("1", client);

    expect(calls[0].sql).toContain("p.kind = 'saved'");
    // 이 쿼리가 앱의 모든 목록이 쓰는 하나뿐인 갈래다(홈·상담·지도·궁합). 조인 단언을
    // 여기서 못박는다 — purchases 조인으로 되돌려도 다른 테스트로는 잡히지 않는다.
    expect(calls[0].sql).toContain("LEFT JOIN entitlements");
    expect(calls[0].sql).toContain("'full_report'");
    expect(calls[0].sql).not.toContain("purchases");
  });

  // 예전 `=== "other" ? "other" : "self"` 였다면 모르는 값이 조용히 목록에 섰다.
  // 모르는 값은 가장 덜 새는 쪽('temp': 어디에도 안 뜬다)으로 접는다.
  it("toProfileRow 는 아는 값만 통과시킨다", () => {
    expect(toProfileRow({ ...dbRow, kind: "saved" }).kind).toBe("saved");
    expect(toProfileRow({ ...dbRow, kind: "temp" }).kind).toBe("temp");
    expect(toProfileRow({ ...dbRow, kind: "무언가새로운값" }).kind).toBe("temp");
    // 0027 이전 값이 남아 있어도 목록에 새지 않는다.
    expect(toProfileRow({ ...dbRow, kind: "other" }).kind).toBe("temp");
  });

  // DELETE 를 보내지 않는 것이 이 테스트의 요점이다. 진짜 CASCADE 동작은 fakeClient
  // 로는 못 잡지만, DELETE 가 안 나가면 flows·matches 의 CASCADE 가 돌 수 없다 —
  // 프로필을 지워도 산 흐름 리포트와 본 궁합이 남는다는 설계 §7 의 요구가 이 한
  // 줄로 기계적으로 보장된다.
  it("deleteProfile 은 행을 지우지 않고 deleted_at 을 찍는다", async () => {
    const { client, calls } = fakeClient([{ id: 2 }]);
    expect(await deleteProfile("1", "2", client)).toBe(true);

    expect(calls[0].sql).toContain("UPDATE profiles");
    expect(calls[0].sql).toContain("deleted_at = now()");
    expect(calls[0].sql).not.toContain("DELETE FROM");
  });

  // user_id 조건이 없으면 URL 의 순번 id 를 하나씩 올려가며 남의 프로필을 지울 수 있다.
  it("deleteProfile 은 user_id 를 함께 필터한다", async () => {
    const { client, calls } = fakeClient([{ id: 2 }]);
    expect(await deleteProfile("1", "2", client)).toBe(true);

    expect(calls[0].sql).toContain("user_id =");
    // 바인딩 순서는 템플릿에 나타난 순서다 — id → user_id.
    expect(calls[0].values).toEqual(["2", "1"]);
  });

  // 핸들러가 "이미 지워진 프로필에 한 번 더 오면 404" 를 약속한다. 그 404 는 이
  // 조건이 RETURNING 을 비우는 데서 나온다.
  it("deleteProfile 은 이미 지워진 행을 다시 지우지 않는다", async () => {
    const { client, calls } = fakeClient([]);
    expect(await deleteProfile("1", "2", client)).toBe(false);

    expect(calls[0].sql).toContain("deleted_at IS NULL");
  });
});
