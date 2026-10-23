import { describe, it, expect } from "vitest";
import { analyze } from "@/lib/saju-core";
import { SECTION_KEYS } from "../sections";
import { buildSectionRequest, SECTION_TOOL_NAME, systemPrompt } from "./index";
import { SECTIONS } from "../sections/registry";
import { outputLanguageBlock, outputLanguageRule } from "./style";
import legacy from "./__fixtures__/ko-system-prompts.json";

const analysis = analyze({ year: 1990, month: 5, day: 15, hour: 10, gender: "male" });

describe("buildSectionRequest", () => {
  it("모든 섹션에 대해 요청을 만든다", () => {
    for (const key of SECTION_KEYS) {
      const req = buildSectionRequest(analysis, key, "ko");
      expect(req.key, key).toBe(key);
      expect(req.system.length, key).toBeGreaterThan(0);
      expect(req.toolName, key).toBe(SECTION_TOOL_NAME);
      expect(req.inputSchema.required, key).toEqual(["content"]);
    }
  });

  it("user 프롬프트에 사실 블록 · 지시문 · 문체 예시가 다 들어간다", () => {
    const req = buildSectionRequest(analysis, "strengths", "ko");
    expect(req.user).toContain("[사실 · 원국]");
    expect(req.user).toContain("[요청 · strengths]");
    expect(req.user).toContain("[문체 예시]");
  });

  it("요청에 대운·세운이 들어가지 않는다", () => {
    const req = buildSectionRequest(analysis, "overview", "ko");
    expect(req.user).not.toContain("[사실 · 대운]");
    expect(req.user).not.toContain("[사실 · 세운]");
  });
});

describe("buildSectionRequest — 언어", () => {
  it("ja 요청은 ja 문체·ja 예시·ja 스키마를 싣고 지시문은 한국어 공통이다", () => {
    const r = buildSectionRequest(analysis, "overview", "ja");
    expect(r.system).toBe(systemPrompt("ja"));
    expect(r.user).toContain(SECTIONS.overview.example.ja);
    expect(r.user).not.toContain(SECTIONS.overview.example.ko);
    expect(r.user).toContain("[요청 · overview]");
    expect(r.user).toContain("日干:");
  });

  it("ko 요청의 시스템 프롬프트는 바뀌지 않았고 ko 예시를 싣는다", () => {
    const r = buildSectionRequest(analysis, "overview", "ko");
    expect(r.system).toBe(legacy.report);
    expect(r.user).toContain(SECTIONS.overview.example.ko);
  });
});

describe("출력 언어 못박기", () => {
  // 평가(2026-10-24)에서 en overview·ja 흐름 v2 가 한국어로 나왔다 — 지시문·[사실]이 한국어라
  // 시스템 프롬프트 첫 줄의 언어 선언만으로는 모델이 끌려간다. 요청 끝에 한 번 더 못박는다.
  it("ja·en·zh 요청은 끝에 [출력 언어] 블록을 싣고 ko 는 싣지 않는다", () => {
    for (const l of ["ja", "en", "zh"] as const) {
      const r = buildSectionRequest(analysis, "overview", l);
      expect(r.user.trimEnd().endsWith(outputLanguageBlock(l).trimEnd()), l).toBe(true);
      expect(r.system).toContain(outputLanguageRule(l));
    }
    expect(buildSectionRequest(analysis, "overview", "ko").user).not.toContain("[출력 언어]");
    expect(outputLanguageBlock("ko")).toBe("");
    expect(outputLanguageRule("ko")).toBe("");
  });
});
