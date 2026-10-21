import { describe, it, expect } from "vitest";
import { emptyLeaves, expectParity, hangulLeaves, keyTree } from "./parity";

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

describe("expectParity", () => {
  it("키가 빠진 언어에서 던진다", () => {
    expect(() =>
      expectParity({ ko: { a: "1" }, ja: {}, en: { a: "1" }, zh: { a: "1" } }),
    ).toThrow();
  });

  it("네 언어가 같고 빈 값이 없으면 조용히 지나간다", () => {
    expect(() =>
      expectParity({ ko: { a: "1" }, ja: { a: "2" }, en: { a: "3" }, zh: { a: "4" } }),
    ).not.toThrow();
  });
});

describe("hangulLeaves", () => {
  it("한글 리프만 고르고 한자는 통과시킨다 — 함수 리프는 건너뛴다", () => {
    expect(hangulLeaves({ a: "甲", b: { c: "갑", d: () => "x" } })).toEqual(["b.c"]);
  });
});

describe("배열과 함수 리프", () => {
  it("hangulLeaves 는 배열 안과 함수 본문의 한글도 잡는다", () => {
    expect(hangulLeaves({ chips: ["甲", "갑"], f: (n: number) => `이용권 ${n}장`, g: (n: number) => `${n} tickets` })).toEqual([
      "chips.1",
      "f",
    ]);
  });

  it("emptyLeaves 는 배열 안의 빈 문자열을 잡고, keyTree 는 배열 길이가 다르면 다르다", () => {
    expect(emptyLeaves({ a: ["x", ""] })).toEqual(["a.1"]);
    expect(keyTree({ a: ["x", "y"] })).not.toEqual(keyTree({ a: ["x"] }));
  });
});
