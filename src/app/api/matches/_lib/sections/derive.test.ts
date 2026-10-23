import { describe, expect, it } from "vitest";
import {
  MATCH_SECTIONS,
  MATCH_SECTION_KEYS,
  isMatchSectionKey,
  matchLlmInputSchema,
  matchSectionVersion,
  parseMatchSectionContent,
} from "./index";
import { LOCALES } from "@/i18n/locales";

describe("MATCH_SECTIONS", () => {
  it("일곱 섹션이다 — 화면 열 개를 일곱 콜이 만든다", () => {
    expect(MATCH_SECTION_KEYS).toEqual([
      "verdict",
      "chemistry",
      "closeness",
      "bond",
      "together",
      "conflict",
      "advice",
    ]);
  });

  it("관점 블록을 쓰는 섹션만 variants 를 갖는다", () => {
    expect(MATCH_SECTIONS.verdict.variants).toEqual([]);
    expect(MATCH_SECTIONS.chemistry.variants).toEqual([]);
    expect(MATCH_SECTIONS.bond.variants).toEqual([]);
    expect(MATCH_SECTIONS.closeness.variants).toEqual(["closeness"]);
    expect(MATCH_SECTIONS.together.variants).toEqual(["presence", "continuity"]);
    expect(MATCH_SECTIONS.conflict.variants).toEqual(["recovery"]);
    expect(MATCH_SECTIONS.advice.variants).toEqual(["advice"]);
  });

  // example 은 문체를 잡아주는 톤 샘플이지 개수 제약까지 지킬 필요는 없다
  // (registry.ts의 다른 예시들도 min() 에 못 미치는 개수로 실려 있다) — 배열
  // 길이는 example 이 아니라 matchLlmInputSchema 의 minItems/maxItems 가 강제한다.
  // 여기서는 example 이 파싱 가능한 JSON 인지만 확인한다 (saju sections/registry.test.ts 와 같은 결).
  it("모든 섹션의 example 이 파싱 가능한 JSON 이다", () => {
    for (const key of MATCH_SECTION_KEYS) {
      expect(() => JSON.parse(MATCH_SECTIONS[key].example.ko), key).not.toThrow();
    }
  });

  it("example 에 숫자가 없다 — 시스템 프롬프트의 숫자 금지를 예시가 깨면 안 된다", () => {
    for (const key of MATCH_SECTION_KEYS) {
      expect(MATCH_SECTIONS[key].example.ko, key).not.toMatch(/[0-9]/);
    }
  });

  it("모든 섹션이 지시문을 갖는다", () => {
    for (const key of MATCH_SECTION_KEYS) {
      expect(MATCH_SECTIONS[key].prompt.length, key).toBeGreaterThan(0);
    }
  });
});

describe("파생", () => {
  it("isMatchSectionKey 는 모르는 키를 거른다", () => {
    expect(isMatchSectionKey("verdict")).toBe(true);
    expect(isMatchSectionKey("overview")).toBe(false);
    expect(isMatchSectionKey(7)).toBe(false);
  });

  it("matchSectionVersion 은 레지스트리 값을 낸다", () => {
    expect(matchSectionVersion("verdict")).toBe(MATCH_SECTIONS.verdict.version);
  });

  it("llm 스키마는 { content } 한 겹으로 감싼다 — 최상위가 배열인 섹션이 있다", () => {
    const schema = matchLlmInputSchema("closeness", "ko");
    expect(schema.type).toBe("object");
    expect(Object.keys(schema.properties as object)).toEqual(["content"]);
    expect(schema.required).toEqual(["content"]);
  });

  it("검증에 실패하면 null 이다 — 호출자는 '없는 섹션' 으로 다룬다", () => {
    expect(parseMatchSectionContent("verdict", { headline: "" }, "ko")).toBeNull();
    expect(parseMatchSectionContent("verdict", { headline: "가", summary: "나" }, "ko"))
      .toEqual({ headline: "가", summary: "나" });
  });
});

describe("스키마 팩토리", () => {
  // 궁합은 길이 제약이 있는 잎 스키마를 쓰지 않아 배율로 달라지는 동작은 없다 —
  // 리포트·흐름과 같은 모양(locale 팩토리)만 못 박는다. 호출부가 갈리지 않게.
  it("schema 는 locale 을 받는 팩토리다", () => {
    expect(typeof MATCH_SECTIONS.verdict.schema).toBe("function");
    expect(MATCH_SECTIONS.verdict.schema("ja").safeParse({ headline: "が", summary: "な" }).success).toBe(true);
    expect(parseMatchSectionContent("verdict", { headline: "가", summary: "나" }, "en"))
      .toEqual({ headline: "가", summary: "나" });
  });
});

describe("예시 — 네 언어", () => {
  for (const l of LOCALES) {
    it(`${l} 예시가 JSON 이고 숫자가 없고 그 언어 스키마를 통과한다`, () => {
      for (const key of MATCH_SECTION_KEYS) {
        const raw = MATCH_SECTIONS[key].example[l];
        expect(() => JSON.parse(raw), `${key}/${l}`).not.toThrow();
        expect(raw, `${key}/${l}`).not.toMatch(/[0-9]/);
        expect(parseMatchSectionContent(key, JSON.parse(raw), l), `${key}/${l}`).not.toBeNull();
      }
    });
  }
  it("ja·en·zh 예시에 한글이 없다", () => {
    for (const l of ["ja", "en", "zh"] as const) {
      for (const key of MATCH_SECTION_KEYS) {
        expect(MATCH_SECTIONS[key].example[l], `${key}/${l}`).not.toMatch(/\p{Script=Hangul}/u);
      }
    }
  });
});
