import { t as common } from "@/i18n/messages/common";
import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("consult 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("이용권 모달의 턴 수는 상수에서 온다 — 문구가 숫자를 품지 않는다", () => {
    expect(t("ko").ticketModal.desc(10)).toBe(
      "상담 1건을 시작하려면 이용권 1장이 필요합니다. 한 번 열면 그 상담에서 10번까지 이야기할 수 있어요.",
    );
    expect(t("en").ticketModal.desc(10)).toContain("10");
  });

  it("목록 줄: 진행 · 남은 횟수 · 장수", () => {
    const m = t("ko");
    expect(m.list.progress(3, 10)).toBe("3/10");
    expect(m.room.remaining(9)).toBe("9회 남음");
    expect(m.board.ticketCount(2)).toBe("2장");
  });

  it("날짜 메타: 오늘 / 어제 / M월 D일", () => {
    expect(common("ko").date.today).toBe("오늘");
    expect(common("ko").date.monthDay(8, 12)).toBe("8월 12일");
    expect(common("en").date.monthDay(8, 12)).toBe("Aug 12");
  });
});

describe("consult 번역 품질 가드", () => {
  it("zh 에 가볍게 읽히는 「随便」이 없다 (리뷰에서 잡힌 것)", () => {
    const flat = (o: unknown): string =>
      typeof o === "string" ? o : typeof o === "function" ? o.toString() : Object.values(o as object).map(flat).join("\n");
    expect(flat(t("zh"))).not.toContain("随便");
  });
});
