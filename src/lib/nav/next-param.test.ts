import { describe, it, expect } from "vitest";
import { defaultNext, loginHref, safeNextPath } from "./next-param";

const DEFAULT = defaultNext("ko");

describe("safeNextPath", () => {
  it("내부 절대 경로는 현재 언어 접두사를 붙여 통과한다 — 이미 있으면 그대로", () => {
    expect(safeNextPath("/report?profile=3", "ko")).toBe("/ko/report?profile=3");
    expect(safeNextPath("/consult?profile=7", "ja")).toBe("/ja/consult?profile=7");
    expect(safeNextPath("/ja/home", "ko")).toBe("/ja/home");
  });

  it("없으면 기본값", () => {
    expect(safeNextPath(undefined, "ko")).toBe(DEFAULT);
    expect(safeNextPath(null, "ko")).toBe(DEFAULT);
    expect(safeNextPath("", "ko")).toBe(DEFAULT);
  });

  it("기본값은 현재 언어의 /home 이다", () => {
    expect(safeNextPath(undefined, "ja")).toBe("/ja/home");
    expect(defaultNext("zh")).toBe("/zh/home");
  });

  it("외부 URL 은 기본값으로 접는다 — 통과시키면 오픈 리다이렉트다", () => {
    expect(safeNextPath("https://evil.example", "ko")).toBe(DEFAULT);
    expect(safeNextPath("http://evil.example", "ko")).toBe(DEFAULT);
  });

  it("스킴 상대 URL 을 막는다 — 브라우저는 //evil.example 를 외부로 읽는다", () => {
    expect(safeNextPath("//evil.example", "ko")).toBe(DEFAULT);
  });

  it("백슬래시 변형을 막는다 — 일부 브라우저가 /\\ 를 // 로 정규화한다", () => {
    expect(safeNextPath("/\\evil.example", "ko")).toBe(DEFAULT);
  });

  it("제어문자가 섞인 값을 막는다 — 개행으로 검사를 우회할 수 있다", () => {
    expect(safeNextPath("/\nhttps://evil.example", "ko")).toBe(DEFAULT);
    expect(safeNextPath("/re\tport", "ko")).toBe(DEFAULT);
    // DEL (U+007F)과 C1 제어문자 (U+0080–U+009F)도 거절한다
    expect(safeNextPath("/home\x7f", "ko")).toBe(DEFAULT);
    expect(safeNextPath("/home\x81", "ko")).toBe(DEFAULT);
  });

  it("상대 경로도 막는다 — 어느 화면 기준인지 알 수 없다", () => {
    expect(safeNextPath("report", "ko")).toBe(DEFAULT);
  });
});

describe("loginHref", () => {
  it("현재 경로를 ?next 에 인코딩해 싣는다 — /login 자체는 <Link> 가 접두사를 붙인다", () => {
    expect(loginHref("/ja/map", "ja")).toBe("/login?next=%2Fja%2Fmap");
    expect(loginHref("/ko/report?profile=3", "ko")).toBe("/login?next=%2Fko%2Freport%3Fprofile%3D3");
  });

  it("안전하지 않은 값은 기본값으로 접는다 — safeNextPath 와 같은 판단이다", () => {
    expect(loginHref("https://evil.example", "ko")).toBe(`/login?next=${encodeURIComponent(DEFAULT)}`);
    expect(loginHref(undefined, "ja")).toBe(`/login?next=${encodeURIComponent("/ja/home")}`);
  });
});
