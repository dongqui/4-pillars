import { describe, it, expect } from "vitest";
import { LENGTH_SCALE, TITLE_SCALE, scaleMax, scaleMin, scaleTitle } from "./length";
import { LOCALES } from "./locales";

describe("언어별 글자수 배율", () => {
  it("네 언어 모두 배율이 있고 ko 는 1 이다", () => {
    for (const l of LOCALES) {
      expect(LENGTH_SCALE[l]).toBeGreaterThan(0);
      expect(TITLE_SCALE[l]).toBeGreaterThan(0);
    }
    expect(LENGTH_SCALE.ko).toBe(1);
    expect(TITLE_SCALE.ko).toBe(1);
  });

  it("상한은 배율을 곱하고 1 아래로 안 내려간다", () => {
    expect(scaleMax("en", 20)).toBe(50);
    expect(scaleMax("ko", 20)).toBe(20);
    expect(scaleMax("zh", 1)).toBe(1);
  });

  it("하한은 1 보다 큰 배율을 무시하고 1 미만만 곱한다", () => {
    expect(scaleMin("en", 15)).toBe(15);
    expect(scaleMin("zh", 15)).toBe(11);
    expect(scaleMin("ko", 8)).toBe(8);
    expect(scaleMin("zh", 1)).toBe(1);
  });

  it("제목 배율은 따로다", () => {
    expect(scaleTitle("en", 20)).toBe(36);
    expect(scaleTitle("zh", 20)).toBe(14);
    expect(scaleTitle("ja", 20)).toBe(20);
  });
});
