import { describe, it, expect } from "vitest";
import { getPackage } from "@/lib/payments/pricing";
import { formatPerTicket, formatPrice } from "./pricing";
import { t } from "@/i18n/messages/checkout";

describe("formatPrice", () => {
  it("패키지의 통화로 청구 금액을 찍는다", () => {
    expect(formatPrice(getPackage("t5", "KRW"))).toBe("₩5,000");
    expect(formatPrice(getPackage("t5", "JPY"))).toBe("¥700");
    expect(formatPrice(getPackage("t5", "USD"))).toBe("$4.50");
  });
});

describe("formatPerTicket", () => {
  it("장당 단가를 적립 장수로 나눠 반올림한다", () => {
    expect(formatPerTicket("ko", getPackage("t10", "KRW"))).toBe("장당 ₩769");
    expect(formatPerTicket("ko", getPackage("t1", "KRW"))).toBe("장당 ₩1,000");
  });

  it("달러는 센트에서 반올림한다 — $4.50 ÷ 6장 = $0.75", () => {
    expect(formatPerTicket("en", getPackage("t5", "USD"))).toBe(
      t("en").packages.perTicket("$0.75"),
    );
    expect(formatPerTicket("ja", getPackage("t5", "JPY"))).toBe(
      t("ja").packages.perTicket("¥117"),
    );
  });

  it("문구는 그 언어의 사전에서 온다", () => {
    expect(formatPerTicket("en", getPackage("t1", "USD"))).not.toMatch(/\p{Script=Hangul}/u);
  });
});
