import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { paddleLocale } from "./paddle-locale";

describe("paddleLocale", () => {
  it("결제창을 화면과 같은 언어로 연다", () => {
    expect(paddleLocale("ko")).toBe("ko");
    expect(paddleLocale("ja")).toBe("ja");
    expect(paddleLocale("en")).toBe("en");
  });

  it("중국어는 간체 코드로 보낸다 — Paddle 은 zh 만으로는 받지 않는다", () => {
    expect(paddleLocale("zh")).toBe("zh-Hans");
  });

  it("모든 언어에 코드가 있다", () => {
    for (const l of LOCALES) expect(paddleLocale(l)).toMatch(/^[a-z]{2}(-[A-Za-z]+)?$/);
  });
});
