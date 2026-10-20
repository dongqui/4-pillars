import { describe, expect, it } from "vitest";
import { enterPick, filterCountries } from "./country-combobox-logic";

const list = [
  { code: "GH", en: "Ghana", ko: "가나" },
  { code: "KR", en: "South Korea", ko: "대한민국" },
  { code: "GB", en: "United Kingdom", ko: "영국" },
];

describe("filterCountries", () => {
  it("빈 검색어면 전부", () => {
    expect(filterCountries(list, "", "ko")).toHaveLength(3);
  });

  it("화면 라벨·영어 이름·코드에 걸린다", () => {
    expect(filterCountries(list, "영국", "ko").map((c) => c.code)).toEqual(["GB"]);
    expect(filterCountries(list, "united", "ko").map((c) => c.code)).toEqual(["GB"]);
    expect(filterCountries(list, "kr", "en").map((c) => c.code)).toEqual(["KR"]);
  });
});

describe("enterPick", () => {
  it("검색어가 있으면 첫 결과", () => {
    expect(enterPick("영국", filterCountries(list, "영국", "ko"))).toBe("GB");
  });

  it("검색어가 비어 있으면 아무것도 고르지 않는다 — 열고 Enter 만 눌러 출생국이 가나로 바뀌면 안 된다", () => {
    expect(enterPick("", list)).toBeNull();
    expect(enterPick("   ", list)).toBeNull();
  });

  it("결과가 없으면 null", () => {
    expect(enterPick("zzz", [])).toBeNull();
  });
});
