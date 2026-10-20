import { describe, it, expect } from "vitest";
import { DEFAULT_LOCALE, LOCALES, isLocale } from "./locales";

describe("locales", () => {
  it("네 언어, 기본은 ko", () => {
    expect(LOCALES).toEqual(["ko", "ja", "en", "zh"]);
    expect(DEFAULT_LOCALE).toBe("ko");
  });

  it("isLocale 은 지원 언어만 통과시킨다", () => {
    for (const l of LOCALES) expect(isLocale(l)).toBe(true);
    expect(isLocale("zh-TW")).toBe(false);
    expect(isLocale("KO")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(isLocale(1)).toBe(false);
  });
});
