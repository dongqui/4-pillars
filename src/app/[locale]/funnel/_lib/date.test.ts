import { describe, it, expect } from "vitest";
import { daysInMonth, clampDay } from "./date";

describe("date helpers", () => {
  it("daysInMonth: 평월/윤년 처리", () => {
    expect(daysInMonth(2021, 2)).toBe(28);
    expect(daysInMonth(2020, 2)).toBe(29); // 윤년
    expect(daysInMonth(1990, 4)).toBe(30);
    expect(daysInMonth(1990, 12)).toBe(31);
  });

  it("clampDay: 월 최대 일수로 제한", () => {
    expect(clampDay(2021, 2, 31)).toBe(28);
    expect(clampDay(1990, 5, 15)).toBe(15);
  });
});
