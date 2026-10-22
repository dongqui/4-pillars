import { describe, expect, it } from "vitest";
import type { CountryEntry } from "@/lib/countries";
import { enterPick, filterCountries } from "./country-combobox-logic";

const list: CountryEntry[] = [
  { code: "GH", label: { ko: "가나", ja: "ガーナ", en: "Ghana", zh: "加纳" } },
  { code: "KR", label: { ko: "대한민국", ja: "韓国", en: "South Korea", zh: "韩国" } },
  { code: "GB", label: { ko: "영국", ja: "イギリス", en: "United Kingdom", zh: "英国" } },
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

  it("그 언어 이름으로 걸린다 — ja 화면에서 イギリス, zh 화면에서 英国", () => {
    expect(filterCountries(list, "イギリス", "ja").map((c) => c.code)).toEqual(["GB"]);
    expect(filterCountries(list, "英国", "zh").map((c) => c.code)).toEqual(["GB"]);
    expect(filterCountries(list, "영국", "ja")).toEqual([]);
  });

  it("결과는 그 언어 이름순 — 목록은 한국어순으로 캐시돼 있어도", () => {
    expect(filterCountries(list, "", "en").map((c) => c.code)).toEqual(["GH", "KR", "GB"]);
    expect(filterCountries(list, "", "ja").map((c) => c.code)).toEqual(["GB", "GH", "KR"]);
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
