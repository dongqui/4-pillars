import { describe, expect, it } from "vitest";
import { getAllCountries } from "countries-and-timezones";
import { isValidTimeZone } from "@/lib/saju-core";
import { LOCALES } from "@/i18n/locales";
import {
  COUNTRY_JA,
  COUNTRY_KO,
  COUNTRY_ZH,
  DEFAULT_ZONE,
  countryLabel,
  countryTimeZones,
  defaultTimeZone,
  isCountryCode,
  listCountries,
} from "./countries";

const codes = Object.keys(getAllCountries());

describe("countries", () => {
  it("패키지가 아는 모든 국가에 한국어 이름이 있다", () => {
    const missing = codes.filter((c) => !COUNTRY_KO[c]);
    expect(missing).toEqual([]);
  });

  it("한국어 이름 표에 패키지가 모르는 코드는 없다", () => {
    const extra = Object.keys(COUNTRY_KO).filter((c) => !codes.includes(c));
    expect(extra).toEqual([]);
  });

  it("COUNTRY_JA·COUNTRY_ZH 는 COUNTRY_KO 와 같은 키 집합이고 빈 값이 없다", () => {
    const koKeys = Object.keys(COUNTRY_KO).sort();
    for (const [name, table] of [
      ["JA", COUNTRY_JA],
      ["ZH", COUNTRY_ZH],
    ] as const) {
      expect(Object.keys(table).sort(), name).toEqual(koKeys);
      expect(Object.entries(table).filter(([, v]) => v.trim() === ""), name).toEqual([]);
    }
  });

  it("DEFAULT_ZONE 의 값은 그 나라의 타임존 목록 안에 있다", () => {
    for (const [code, tz] of Object.entries(DEFAULT_ZONE)) {
      expect(countryTimeZones(code), `${code} → ${tz}`).toContain(tz);
    }
  });

  it("대표 타임존은 언제나 이 런타임의 Intl 이 아는 이름이다 — 패키지가 ICU 보다 새 존을 알아도", () => {
    for (const code of codes) {
      const tz = defaultTimeZone(code);
      if (tz !== null) expect(isValidTimeZone(tz), `${code}: ${tz}`).toBe(true);
    }
  });

  it("타임존이 하나도 없는 나라(허드 맥도널드 제도)는 목록에서 뺀다 — 고르면 저장할 수 없다", () => {
    expect(countryTimeZones("HM")).toEqual([]);
    expect(listCountries().find((c) => c.code === "HM")).toBeUndefined();
  });

  it("isCountryCode: 패키지의 코드만 참", () => {
    expect(isCountryCode("KR")).toBe(true);
    expect(isCountryCode("GB")).toBe(true);
    expect(isCountryCode("XX")).toBe(false);
    expect(isCountryCode("kr")).toBe(false);
  });

  it("countryTimeZones: 한국은 Asia/Seoul 하나, 미국은 뉴욕을 포함, 모르는 코드는 빈 배열", () => {
    expect(countryTimeZones("KR")).toEqual(["Asia/Seoul"]);
    expect(countryTimeZones("US")).toContain("America/New_York");
    expect(countryTimeZones("XX")).toEqual([]);
  });

  it("defaultTimeZone: 다중 타임존 국가는 대표 도시, 단일 국가는 그것, 모르는 코드는 null", () => {
    expect(defaultTimeZone("RU")).toBe("Europe/Moscow");
    expect(defaultTimeZone("AU")).toBe("Australia/Sydney");
    expect(defaultTimeZone("GB")).toBe("Europe/London");
    expect(defaultTimeZone("XX")).toBeNull();
  });

  it("countryLabel: 네 언어 — en 은 패키지 영어명, 모르는 코드는 코드 그대로", () => {
    expect(countryLabel("GB", "ko")).toBe("영국");
    expect(countryLabel("GB", "ja")).toBe("イギリス");
    expect(countryLabel("GB", "en")).toBe("United Kingdom");
    expect(countryLabel("GB", "zh")).toBe("英国");
    for (const l of LOCALES) expect(countryLabel("XX", l)).toBe("XX");
  });

  it("listCountries: 전부 들어 있고 한국어 이름순, 원소는 네 언어 라벨을 든다", () => {
    const list = listCountries();
    expect(list).toHaveLength(codes.filter((c) => countryTimeZones(c).length > 0).length);
    const kos = list.map((c) => c.label.ko);
    expect(kos).toEqual([...kos].sort((a, b) => a.localeCompare(b, "ko")));
    expect(list.find((c) => c.code === "KR")).toEqual({
      code: "KR",
      label: { ko: "대한민국", ja: "韓国", en: "South Korea", zh: "韩国" },
    });
  });
});
