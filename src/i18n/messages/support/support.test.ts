import { t as common } from "@/i18n/messages/common";
import { describe, it, expect } from "vitest";
import { REFUND_REASONS } from "@/lib/support/types";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("support 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("환불 사유 표시명은 REFUND_REASONS 와 같은 개수·순서 — 값은 한국어 정식, 표시는 이 배열", () => {
    expect(t("ko").refundReasons).toEqual([...REFUND_REASONS]);
    expect(t("en").refundReasons).toHaveLength(REFUND_REASONS.length);
  });

  it("옵션 제목은 재료로 조립된다", () => {
    const o = t("ko").option;
    expect(o.flow(2026)).toBe("2026 한 해의 흐름");
    expect(o.flow(null)).toBe("한 해의 흐름");
    expect(o.pair("동진", "민수")).toBe("동진 × 민수");
    expect(o.refundSub(4, "3,000원")).toBe("남은 4장 → 3,000원 환불");
  });

  it("환불 문구", () => {
    const r = t("ko").refund;
    expect(r.button("3,000원")).toBe("3,000원 환불받기");
    expect(r.button(null)).toBe("환불받기");
    expect(r.sentDesc("3,000원", false)).toBe("3,000원이 결제하신 수단으로 돌아가요. 카드사에 따라 3~7일 걸려요.");
    expect(r.sentDesc("3,000원", true)).toBe("환불을 접수했어요. 처리에 시간이 걸릴 수 있어요.");
  });

  it("날짜 메타: 오늘 / 어제 / M월 D일", () => {
    const d = common("ko").date;
    expect(d.today).toBe("오늘");
    expect(d.monthDay(9, 24)).toBe("9월 24일");
    expect(common("en").date.monthDay(9, 24)).toBe("Sep 24");
  });
});
