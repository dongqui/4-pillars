import { describe, it, expect } from "vitest";
import { closedLocales } from "./closed";
import { DEFAULT_LOCALE, LOCALES } from "./locales";
import { CLOSED_FALLBACK, isOpenLocale, openLocales, toOpenLocale } from "./open";

// 이 파일은 스위치를 목킹하지 않는다 — 지금 실제로 닫혀 있는 상태를 그대로 본다.

describe("닫아 둔 언어", () => {
  it("zh 를 닫아 두었다", () => {
    expect(closedLocales()).toEqual(["zh"]);
    expect(isOpenLocale("zh")).toBe(false);
    for (const l of ["ko", "ja", "en"] as const) expect(isOpenLocale(l)).toBe(true);
  });

  it("열어 둔 언어는 LOCALES 의 순서를 따른다 — 전환기의 표시 순서다", () => {
    expect(openLocales()).toEqual(LOCALES.filter((l) => l !== "zh"));
  });

  it("닫힌 언어는 영어로 보내고, 열린 언어는 그대로 둔다", () => {
    expect(toOpenLocale("zh")).toBe("en");
    expect(toOpenLocale("ja")).toBe("ja");
  });

  // 둘 중 하나라도 닫으면 닫힌 언어를 찾아온 사람이 다시 닫힌 언어로 간다(무한 리디렉트).
  it("기본 언어와 대체 언어는 닫을 수 없다", () => {
    expect(closedLocales()).not.toContain(DEFAULT_LOCALE);
    expect(closedLocales()).not.toContain(CLOSED_FALLBACK);
  });
});
