import { describe, it, expect } from "vitest";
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
