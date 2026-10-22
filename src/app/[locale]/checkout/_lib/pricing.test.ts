import { describe, it, expect } from "vitest";
import { formatKrw, formatPerTicket } from "./pricing";
import { t } from "@/i18n/messages/checkout";

describe("formatKrw", () => {
  it.each([
    [0, "₩0"],
    [900, "₩900"],
    [9900, "₩9,900"],
    [19900, "₩19,900"],
    [1234567, "₩1,234,567"],
  ])("%i → %s", (won, expected) => {
    expect(formatKrw(won)).toBe(expected);
  });
});

describe("formatPerTicket", () => {
  it("장당 단가를 반올림해 보여준다", () => {
    expect(formatPerTicket("ko", 10000, 13)).toBe("장당 ₩769");
    expect(formatPerTicket("ko", 1000, 1)).toBe("장당 ₩1,000");
  });

  it("문구는 그 언어의 사전에서, 통화 표기는 그대로", () => {
    expect(formatPerTicket("en", 1000, 1)).toBe(t("en").packages.perTicket("₩1,000"));
    expect(formatPerTicket("en", 1000, 1)).not.toMatch(/\p{Script=Hangul}/u);
  });
});
