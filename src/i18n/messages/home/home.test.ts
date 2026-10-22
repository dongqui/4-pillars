import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("home 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("리포트 배지의 '일부 무료' 는 가격을 받는 함수 값", () => {
    expect(t("ko").explore.partlyFree("1,000원")).toBe("1,000원 · 일부 무료");
  });

  it("메타 제목은 언어별", () => {
    expect(t("ko").meta.title).toBe("홈");
    expect(t("en").meta.title).not.toMatch(/\p{Script=Hangul}/u);
  });
});
