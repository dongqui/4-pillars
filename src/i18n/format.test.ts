import { describe, it, expect } from "vitest";
import { formatDate, formatNumber, formatTime, formatYearMonth } from "./format";

describe("formatNumber", () => {
  it("세 자리 쉼표, 네 언어 동일", () => {
    expect(formatNumber("ko", 12345)).toBe("12,345");
    expect(formatNumber("en", 1000000)).toBe("1,000,000");
    expect(formatNumber("zh", 999)).toBe("999");
    expect(formatNumber("ja", -12345)).toBe("-12,345");
  });
});

describe("formatDate", () => {
  const d = { y: 2026, m: 10, d: 20 };

  it("언어별 표기", () => {
    expect(formatDate("ko", d)).toBe("2026년 10월 20일");
    expect(formatDate("ja", d)).toBe("2026年10月20日");
    expect(formatDate("zh", d)).toBe("2026年10月20日");
    expect(formatDate("en", d)).toBe("October 20, 2026");
    expect(formatDate("en", { y: 2026, m: 1, d: 5 })).toBe("January 5, 2026");
  });
});

describe("formatTime", () => {
  it("ko·en 은 12시간제, ja·zh 는 24시간제", () => {
    expect(formatTime("ko", { h: 15, m: 5 })).toBe("오후 3:05");
    expect(formatTime("ko", { h: 0, m: 30 })).toBe("오전 12:30");
    expect(formatTime("ko", { h: 12, m: 0 })).toBe("오후 12:00");
    expect(formatTime("en", { h: 15, m: 5 })).toBe("3:05 PM");
    expect(formatTime("en", { h: 9, m: 0 })).toBe("9:00 AM");
    expect(formatTime("ja", { h: 15, m: 5 })).toBe("15:05");
    expect(formatTime("zh", { h: 9, m: 5 })).toBe("9:05");
  });
});

describe("formatYearMonth", () => {
  it("연·월만 — ko 는 '년 월', ja·zh 는 年月, en 은 월 이름 뒤 연도", () => {
    const d = { y: 2027, m: 2 };
    expect(formatYearMonth("ko", d)).toBe("2027년 2월");
    expect(formatYearMonth("ja", d)).toBe("2027年2月");
    expect(formatYearMonth("zh", d)).toBe("2027年2月");
    expect(formatYearMonth("en", d)).toBe("February 2027");
  });
});
