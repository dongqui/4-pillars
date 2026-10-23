import { describe, it, expect } from "vitest";
import { STYLE } from "./style";
import { systemPrompt } from "./system";
import legacy from "./__fixtures__/ko-system-prompts.json";

describe("systemPrompt", () => {
  // ko 프롬프트는 글자 하나 안 바뀐다(스펙 전역 제약). 픽스처는 이 작업 직전의 문자열이다.
  it("ko 는 바뀌지 않았다", () => {
    expect(systemPrompt("ko")).toBe(legacy.report);
  });

  it("ja 에는 ja 문체가 있고 ko 문체가 없다 — 공통 규칙은 한국어 그대로", () => {
    const p = systemPrompt("ja");
    expect(p).toContain(STYLE.ja.register);
    expect(p).not.toContain("해요체");
    expect(p).toContain("[사실]");
    expect(p).toContain("당신은 일본어 사주 리포트를 쓰는 작성자다");
  });

  it("en 의 금지 용어 줄은 영문 사전 용어로 적힌다", () => {
    const p = systemPrompt("en");
    expect(p).toContain("Day Master");
    expect(p).toContain("Wood, Fire, Earth, Metal, Water");
    expect(p).not.toContain("일간·십성");
  });
});
