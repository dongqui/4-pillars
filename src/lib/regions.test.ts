import { describe, it, expect } from "vitest";
import { isValidTimeZone } from "@/lib/saju-core";
import { countryTimeZones } from "@/lib/countries";
import { LOCALES } from "@/i18n/locales";
import {
  getRegions,
  findRegion,
  localeToCountry,
  resolveBirthPlace,
  regionLabel,
  DEFAULT_REGION_ID,
  REGION_COUNTRIES,
  isRegionCountry,
} from "./regions";

describe("regions", () => {
  it("KR 17 · JP 47 · US 51 · CN 33", () => {
    expect(getRegions("KR")).toHaveLength(17);
    expect(getRegions("JP")).toHaveLength(47);
    expect(getRegions("US")).toHaveLength(51);
    expect(getRegions("CN")).toHaveLength(33);
  });

  it("지역 목록이 있는 나라는 넷이고 isRegionCountry 가 가른다", () => {
    expect(REGION_COUNTRIES).toEqual(["KR", "JP", "US", "CN"]);
    expect(isRegionCountry("US")).toBe(true);
    expect(isRegionCountry("GB")).toBe(false);
    expect(isRegionCountry("OTHER")).toBe(false);
  });

  it("id 는 국가 내에서 유일하다", () => {
    for (const c of REGION_COUNTRIES) {
      const ids = getRegions(c).map((r) => r.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("모든 지역의 tz 가 유효한 IANA 이름이다", () => {
    for (const c of REGION_COUNTRIES) {
      for (const r of getRegions(c)) {
        expect(isValidTimeZone(r.tz), `${c}/${r.id}: ${r.tz}`).toBe(true);
      }
    }
  });

  it("기본 지역 id 가 실제로 존재한다", () => {
    for (const c of REGION_COUNTRIES) {
      expect(findRegion(c, DEFAULT_REGION_ID[c])).toBeDefined();
    }
  });

  it("resolveBirthPlace: 지역이면 그 타임존·경도", () => {
    expect(resolveBirthPlace({ country: "JP", regionId: "tokyo" })).toEqual({
      timeZone: "Asia/Tokyo",
      longitude: 139.69,
    });
    expect(resolveBirthPlace({ country: "US", regionId: "ny" })).toEqual({
      timeZone: "America/New_York",
      longitude: -74.01,
    });
  });

  it("resolveBirthPlace: 지역 목록이 없는 나라는 타임존만, 경도 null", () => {
    expect(resolveBirthPlace({ country: "GB", timeZone: "Europe/London" })).toEqual({
      timeZone: "Europe/London",
      longitude: null,
    });
  });

  it("resolveBirthPlace: 이 런타임의 Intl 이 모르는 타임존(브라우저가 더 새 tz 를 알 때)은 그 나라 대표 타임존으로 접는다", () => {
    // America/Coyhaique 는 tzdata 2025a 에 생겼다. 서버 ICU 가 알면 그대로, 모르면 America/Santiago 로.
    const r = resolveBirthPlace({ country: "CL", timeZone: "America/Coyhaique" });
    expect(r).not.toBeNull();
    expect(isValidTimeZone(r!.timeZone)).toBe(true);
    expect(countryTimeZones("CL")).toContain(r!.timeZone);
    expect(r!.longitude).toBeNull();
  });

  it("resolveBirthPlace: 없는 지역은 null", () => {
    expect(resolveBirthPlace({ country: "KR", regionId: "atlantis" })).toBeNull();
  });

  it("모든 지역이 네 언어 라벨을 비어 있지 않게 가진다", () => {
    for (const c of REGION_COUNTRIES) {
      for (const r of getRegions(c)) {
        for (const l of LOCALES) {
          expect(r.label[l]?.trim(), `${c}/${r.id}/${l}`).toBeTruthy();
        }
      }
    }
  });

  it("regionLabel: 네 언어", () => {
    const ny = findRegion("US", "ny")!;
    expect([ny.label.ko, ny.label.ja, ny.label.en, ny.label.zh]).toEqual([
      "뉴욕",
      "ニューヨーク",
      "New York",
      "纽约",
    ]);
    const tokyo = findRegion("JP", "tokyo")!;
    expect(regionLabel(tokyo, "ko")).toBe("도쿄");
    expect(regionLabel(tokyo, "ja")).toBe("東京都");
    expect(regionLabel(tokyo, "en")).toBe("Tokyo");
    expect(regionLabel(tokyo, "zh")).toBe("东京都");
    expect(regionLabel(findRegion("KR", "seoul")!, "ja")).toBe("ソウル");
    expect(regionLabel(findRegion("CN", "beijing")!, "en")).toBe("Beijing");
  });

  it("산시(山西)·산시(陕西)는 네 언어 모두 서로 다르다", () => {
    const a = findRegion("CN", "shanxi")!;
    const b = findRegion("CN", "shaanxi")!;
    for (const l of LOCALES) expect(a.label[l], l).not.toBe(b.label[l]);
    expect(a.label.en).toBe("Shanxi");
    expect(b.label.en).toBe("Shaanxi");
  });

  it("localeToCountry: ko→KR, ja→JP, en→US, zh→CN", () => {
    expect(localeToCountry("ko")).toBe("KR");
    expect(localeToCountry("ja")).toBe("JP");
    expect(localeToCountry("en")).toBe("US");
    expect(localeToCountry("zh")).toBe("CN");
  });
});
