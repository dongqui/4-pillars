import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { CURRENCIES } from "./currency";
import { PROVIDERS, currencyFor, parseProvider, providerFor } from "./market";

describe("시장: 언어 → 통화 → 제공자", () => {
  it("언어가 통화를 정한다", () => {
    expect(currencyFor("ko")).toBe("KRW");
    expect(currencyFor("ja")).toBe("JPY");
    expect(currencyFor("en")).toBe("USD");
    expect(currencyFor("zh")).toBe("USD");
  });

  it("통화가 제공자를 정한다 — 원화만 포트원이다", () => {
    expect(providerFor("KRW")).toBe("portone");
    expect(providerFor("JPY")).toBe("paddle");
    expect(providerFor("USD")).toBe("paddle");
  });

  it("모든 언어·통화가 표에 있다", () => {
    for (const l of LOCALES) expect(CURRENCIES).toContain(currencyFor(l));
    for (const c of CURRENCIES) expect(PROVIDERS).toContain(providerFor(c));
  });
});

describe("parseProvider", () => {
  it("지금 쓰는 제공자만 받는다", () => {
    expect(parseProvider("portone")).toBe("portone");
    expect(parseProvider("paddle")).toBe("paddle");
  });

  it("옛 제공자와 빈 값은 null 이다 — 그 행은 확정·환불에서 막다른 쪽으로 접힌다", () => {
    expect(parseProvider("tosspayments")).toBeNull();
    expect(parseProvider(null)).toBeNull();
    expect(parseProvider("")).toBeNull();
  });
});
