import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// 언어 스위치(i18n/closed.ts)를 테스트가 쥔다. 기본은 전부 연 상태다.
const closed = vi.hoisted(() => ({ list: [] as string[] }));
vi.mock("@/i18n/closed", () => ({ closedLocales: () => closed.list }));

import { localeFromCountry, parseAcceptLanguage, resolveLocale } from "./detect";

describe("parseAcceptLanguage", () => {
  it("q 순서로 첫 지원 언어", () => {
    expect(parseAcceptLanguage("ja,en-US;q=0.9,en;q=0.8")).toBe("ja");
    expect(parseAcceptLanguage("fr-FR,fr;q=0.9,en;q=0.5")).toBe("en");
    expect(parseAcceptLanguage("en-US,ko;q=0.8")).toBe("en");
    expect(parseAcceptLanguage("zh-TW,zh;q=0.9")).toBe("zh");
    expect(parseAcceptLanguage("fr;q=0.5,ko;q=0.9")).toBe("ko");
  });

  it("와일드카드·빈 값·미지원만 있으면 null", () => {
    expect(parseAcceptLanguage("*")).toBeNull();
    expect(parseAcceptLanguage("")).toBeNull();
    expect(parseAcceptLanguage(null)).toBeNull();
    expect(parseAcceptLanguage("de,fr")).toBeNull();
  });
});

describe("localeFromCountry", () => {
  it("국가 → 언어", () => {
    expect(localeFromCountry("KR")).toBe("ko");
    expect(localeFromCountry("jp")).toBe("ja");
    for (const c of ["CN", "TW", "HK", "SG"]) expect(localeFromCountry(c)).toBe("zh");
    expect(localeFromCountry("US")).toBe("en");
    expect(localeFromCountry("DE")).toBe("en");
  });

  it("없으면 null — 다음 단계로 넘긴다", () => {
    expect(localeFromCountry(null)).toBeNull();
    expect(localeFromCountry("")).toBeNull();
  });
});

describe("resolveLocale", () => {
  it("쿠키 > 국가 > Accept-Language > ko", () => {
    expect(resolveLocale({ cookie: "zh", country: "JP", acceptLanguage: "en" })).toBe("zh");
    expect(resolveLocale({ cookie: "xx", country: "JP", acceptLanguage: "en" })).toBe("ja");
    expect(resolveLocale({ country: null, acceptLanguage: "en" })).toBe("en");
    expect(resolveLocale({})).toBe("ko");
  });
});

describe("zh 를 닫았을 때", () => {
  beforeEach(() => {
    closed.list = ["zh"];
  });
  afterEach(() => {
    closed.list = [];
  });

  it("Accept-Language 의 zh 는 건너뛰고, 다른 지원 언어가 없으면 en", () => {
    expect(parseAcceptLanguage("zh-CN,zh;q=0.9")).toBe("en");
    expect(parseAcceptLanguage("zh-CN,ja;q=0.8")).toBe("ja");
    expect(parseAcceptLanguage("zh-TW,ko;q=0.5,en;q=0.9")).toBe("en");
    expect(parseAcceptLanguage("de,fr")).toBeNull();
  });

  it("중화권 접속은 en", () => {
    for (const c of ["CN", "TW", "HK", "SG"]) expect(localeFromCountry(c)).toBe("en");
    expect(localeFromCountry("JP")).toBe("ja");
  });

  it("zh 쿠키는 en 으로 읽는다 — 국가·Accept-Language 로 넘기지 않는다(그 사람은 zh 를 골랐다)", () => {
    expect(resolveLocale({ cookie: "zh", country: "JP", acceptLanguage: "ko" })).toBe("en");
    expect(resolveLocale({ cookie: "ja", country: "CN" })).toBe("ja");
  });
});
