import { describe, it, expect } from "vitest";
import { scriptCheck, stringLeaves } from "./script-check";

describe("scriptCheck", () => {
  it("ko 는 한글이 있어야 한다", () => {
    expect(scriptCheck("ko", "기준이 선 사람이에요.").ok).toBe(true);
    expect(scriptCheck("ko", "Calm person.").ok).toBe(false);
  });
  it("ja 는 가나가 있고 한글이 없어야 한다 — 한자는 허용", () => {
    expect(scriptCheck("ja", "表向きは穏やかな人です。").ok).toBe(true);
    expect(scriptCheck("ja", "穏やかでも 기준이 있는 사람").ok).toBe(false);
    expect(scriptCheck("ja", "表向").ok).toBe(false);
  });
  it("zh 는 한자가 있고 가나·한글이 없어야 한다", () => {
    expect(scriptCheck("zh", "表面沉稳。").ok).toBe(true);
    expect(scriptCheck("zh", "表面沉稳、です。").ok).toBe(false);
  });
  it("en 은 CJK 가 없어야 한다", () => {
    expect(scriptCheck("en", "Calm on the surface.").ok).toBe(true);
    expect(scriptCheck("en", "Calm — 日干 is strong.").ok).toBe(false);
  });
  it("stringLeaves 는 경로와 함께 문자열 잎을 편다", () => {
    expect(stringLeaves({ a: "x", b: [{ title: "t" }] })).toEqual([
      { path: "a", value: "x" },
      { path: "b[0].title", value: "t" },
    ]);
  });
});
