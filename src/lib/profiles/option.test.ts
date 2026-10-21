import { describe, expect, it } from "vitest";
import { birthLabelOf } from "./option";

const birth = { year: 1990, month: 4, day: 5 };

describe("birthLabelOf", () => {
  it("ko — 날짜는 format.ts 표기, 시각은 12시간제", () => {
    expect(birthLabelOf("ko", { birth, time: { hour: 7, minute: 20 } })).toBe("1990년 4월 5일 · 오전 7:20");
  });

  it("ko — 시각이 없으면 '시간 모름'", () => {
    expect(birthLabelOf("ko", { birth, time: null })).toBe("1990년 4월 5일 · 시간 모름");
  });

  it("en — 영어 날짜와 AM/PM", () => {
    expect(birthLabelOf("en", { birth, time: { hour: 7, minute: 20 } })).toBe("April 5, 1990 · 7:20 AM");
  });

  it("ja — 24시간제, 시각 모름은 일본어", () => {
    expect(birthLabelOf("ja", { birth, time: { hour: 19, minute: 5 } })).toBe("1990年4月5日 · 19:05");
    expect(birthLabelOf("ja", { birth, time: null })).toBe("1990年4月5日 · 時刻不明");
  });
});
