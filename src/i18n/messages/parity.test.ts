import { describe, it, expect } from "vitest";
import { emptyLeaves, keyTree } from "./parity";

describe("keyTree", () => {
  it("중첩 객체를 점 경로 목록으로 편다 — 함수는 리프다", () => {
    expect(keyTree({ b: "1", a: { y: () => "x", x: "2" } })).toEqual(["a.x", "a.y", "b"]);
  });
});

describe("emptyLeaves", () => {
  it("빈 문자열인 경로만 고른다", () => {
    expect(emptyLeaves({ a: "", b: { c: "", d: "ok" } })).toEqual(["a", "b.c"]);
    expect(emptyLeaves({ a: "x" })).toEqual([]);
  });
});
