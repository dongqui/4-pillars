import { describe, expect, it } from "vitest";
import { canonicalTimeZone, isValidTimeZone, offsetMinutes, zonedToUtc } from "./time-zone";

describe("offsetMinutes", () => {
  it("서울 1990 년은 +540", () => {
    expect(offsetMinutes("Asia/Seoul", new Date(Date.UTC(1990, 4, 15)))).toBe(540);
  });

  it("서울 1988 년 7 월(서머타임)은 +600", () => {
    expect(offsetMinutes("Asia/Seoul", new Date(Date.UTC(1988, 6, 1)))).toBe(600);
  });

  it("서울 1955 년 1 월은 +510 (UTC+8:30. 그해 여름은 +9:30 서머타임이라 1 월로 본다)", () => {
    expect(offsetMinutes("Asia/Seoul", new Date(Date.UTC(1955, 0, 1)))).toBe(510);
  });

  it("서울 1905 년은 지방시 +508 (8:27:52 를 분으로 반올림)", () => {
    expect(offsetMinutes("Asia/Seoul", new Date(Date.UTC(1905, 0, 1)))).toBe(508);
  });

  it("뉴욕은 겨울 −300, 여름 −240", () => {
    expect(offsetMinutes("America/New_York", new Date(Date.UTC(2020, 0, 1)))).toBe(-300);
    expect(offsetMinutes("America/New_York", new Date(Date.UTC(2020, 6, 1)))).toBe(-240);
  });

  it("UTC 는 0", () => {
    expect(offsetMinutes("UTC", new Date(Date.UTC(2020, 0, 1)))).toBe(0);
  });
});

describe("zonedToUtc", () => {
  it("서울 1990-05-15 14:30 → 05:30Z", () => {
    expect(
      zonedToUtc({ year: 1990, month: 5, day: 15, hour: 14, minute: 30 }, "Asia/Seoul").toISOString(),
    ).toBe("1990-05-15T05:30:00.000Z");
  });

  it("뉴욕 2020-01-01 10:00 → 15:00Z", () => {
    expect(
      zonedToUtc({ year: 2020, month: 1, day: 1, hour: 10, minute: 0 }, "America/New_York").toISOString(),
    ).toBe("2020-01-01T15:00:00.000Z");
  });

  it("서머타임 전환으로 존재하지 않는 시각(서울 1988-05-08 02:30)은 전환 전 오프셋(+9)으로 읽는다", () => {
    expect(
      zonedToUtc({ year: 1988, month: 5, day: 8, hour: 2, minute: 30 }, "Asia/Seoul").toISOString(),
    ).toBe("1988-05-07T17:30:00.000Z");
  });

  it("알 수 없는 타임존은 던진다", () => {
    expect(() =>
      zonedToUtc({ year: 2020, month: 1, day: 1, hour: 0, minute: 0 }, "Mars/Olympus"),
    ).toThrow();
  });
});

describe("isValidTimeZone / canonicalTimeZone", () => {
  it("정규 이름은 그대로", () => {
    expect(isValidTimeZone("Asia/Tokyo")).toBe(true);
    expect(canonicalTimeZone("Asia/Tokyo")).toBe("Asia/Tokyo");
  });

  it("옛 별칭은 해석된다 — 정규화 여부는 ICU 버전에 달려 있어 둘 다 받는다", () => {
    expect(canonicalTimeZone("Asia/Calcutta")).toMatch(/^Asia\/(Kolkata|Calcutta)$/);
  });

  it("모르는 이름은 false / null", () => {
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(canonicalTimeZone("Mars/Olympus")).toBeNull();
  });
});
