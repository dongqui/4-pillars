import { describe, it, expect } from "vitest";
import { localeFromPath, localePath, stripLocale, switchLocalePath } from "./path";

describe("localeFromPath", () => {
  it("첫 세그먼트가 지원 언어면 그 값", () => {
    expect(localeFromPath("/ja")).toBe("ja");
    expect(localeFromPath("/ja/")).toBe("ja");
    expect(localeFromPath("/ja/report?x=1")).toBe("ja");
  });

  it("아니면 null", () => {
    expect(localeFromPath("/")).toBeNull();
    expect(localeFromPath("/report")).toBeNull();
    expect(localeFromPath("/japan/report")).toBeNull();
  });
});

describe("stripLocale", () => {
  it("접두사를 뗀다", () => {
    expect(stripLocale("/ja")).toBe("/");
    expect(stripLocale("/ja/")).toBe("/");
    expect(stripLocale("/ja/report")).toBe("/report");
    expect(stripLocale("/report")).toBe("/report");
  });
});

describe("localePath", () => {
  it("내부 경로에 접두사를 붙인다", () => {
    expect(localePath("ja", "/report")).toBe("/ja/report");
    expect(localePath("ja", "/report?profile=3")).toBe("/ja/report?profile=3");
    expect(localePath("ja", "/")).toBe("/ja");
  });

  it("이미 접두사가 있으면 다른 언어라도 그대로 — 전환기가 이 성질에 기댄다", () => {
    expect(localePath("ja", "/en/report")).toBe("/en/report");
    expect(localePath("ja", "/ja")).toBe("/ja");
  });

  it("/api 는 기계 엔드포인트라 건드리지 않는다", () => {
    expect(localePath("ja", "/api/auth/login/google?next=%2Fja%2Fhome")).toBe(
      "/api/auth/login/google?next=%2Fja%2Fhome",
    );
    expect(localePath("ja", "/api")).toBe("/api");
    expect(localePath("ja", "/apis")).toBe("/ja/apis");
  });

  it("외부·앵커·mailto·tel 은 그대로", () => {
    expect(localePath("ja", "https://example.com/x")).toBe("https://example.com/x");
    expect(localePath("ja", "#top")).toBe("#top");
    expect(localePath("ja", "mailto:a@b.c")).toBe("mailto:a@b.c");
    expect(localePath("ja", "tel:0212345678")).toBe("tel:0212345678");
  });
});

describe("switchLocalePath", () => {
  it("접두사를 바꾸고 쿼리·해시를 유지한다", () => {
    expect(switchLocalePath("/ja/report?x=1", "en")).toBe("/en/report?x=1");
    expect(switchLocalePath("/ja/report#s", "zh")).toBe("/zh/report#s");
  });

  it("루트와 접두사 없는 경로", () => {
    expect(switchLocalePath("/", "ja")).toBe("/ja");
    expect(switchLocalePath("/ja", "en")).toBe("/en");
    expect(switchLocalePath("/report", "en")).toBe("/en/report");
  });
});
