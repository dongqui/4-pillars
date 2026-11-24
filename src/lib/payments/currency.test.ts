import { describe, it, expect } from "vitest";
import { CURRENCIES, formatDigits, formatMoney, parseCurrency } from "./currency";

describe("통화 표기", () => {
  it("소수 자리가 없는 통화는 최소 단위가 곧 표시 단위다", () => {
    expect(formatMoney(1234567, "KRW")).toBe("₩1,234,567");
    expect(formatMoney(1000, "KRW")).toBe("₩1,000");
    expect(formatMoney(150, "JPY")).toBe("¥150");
    expect(formatMoney(1300, "JPY")).toBe("¥1,300");
  });

  it("USD 는 센트를 달러로 옮기고 소수 두 자리를 항상 찍는다", () => {
    expect(formatMoney(450, "USD")).toBe("$4.50");
    expect(formatMoney(100, "USD")).toBe("$1.00");
    expect(formatMoney(5, "USD")).toBe("$0.05");
    expect(formatMoney(100000, "USD")).toBe("$1,000.00");
  });

  it("기호 없는 숫자만 따로 얻을 수 있다 — 사전이 단위를 뒤에 붙인다", () => {
    expect(formatDigits(1000, "KRW")).toBe("1,000");
    expect(formatDigits(150, "JPY")).toBe("150");
    expect(formatDigits(850, "USD")).toBe("8.50");
  });

  it("소수로 들어온 값은 반올림한다 — 장당 단가 나눗셈이 여기로 온다", () => {
    expect(formatMoney(116.67, "JPY")).toBe("¥117");
    expect(formatMoney(74.6, "USD")).toBe("$0.75");
  });
});

describe("parseCurrency", () => {
  it("닫힌 집합의 값만 받는다", () => {
    for (const c of CURRENCIES) expect(parseCurrency(c)).toBe(c);
  });

  it("모르는 값은 null 이다 — DB 의 text 열을 그대로 믿지 않는다", () => {
    expect(parseCurrency("EUR")).toBeNull();
    expect(parseCurrency("krw")).toBeNull();
    expect(parseCurrency(null)).toBeNull();
    expect(parseCurrency(undefined)).toBeNull();
    expect(parseCurrency(1000)).toBeNull();
  });
});
