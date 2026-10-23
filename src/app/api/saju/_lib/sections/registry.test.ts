import { describe, it, expect, expectTypeOf } from "vitest";
import { SECTIONS, type SectionSpec } from "./registry";
import type { SectionContent } from "./derive";

const entries = Object.entries(SECTIONS) as [string, SectionSpec][];

describe("SECTIONS", () => {
  // 상단 히어로 + 01 은 overview 하나가 겸한다. 이 수가 곧 /home 의 "N개 중 M개 열림"이다.
  it("섹션 13개", () => {
    expect(entries).toHaveLength(13);
  });

  it("모든 섹션이 version >= 1", () => {
    for (const [key, spec] of entries) {
      expect(spec.version, key).toBeGreaterThanOrEqual(1);
    }
  });

  it("모든 섹션이 tier / prompt / heading 을 갖는다", () => {
    for (const [key, spec] of entries) {
      expect(["free", "paid"], key).toContain(spec.tier);
      expect(spec.prompt.length, key).toBeGreaterThan(0);
      expect(spec.heading.category.length, key).toBeGreaterThan(0);
      expect(spec.heading.title.length, key).toBeGreaterThan(0);
    }
  });

  it("모든 섹션의 톤 예시가 파싱 가능한 JSON 이다", () => {
    for (const [key, spec] of entries) {
      expect(() => JSON.parse(spec.example), key).not.toThrow();
    }
  });

  // 예시는 규칙보다 세다. 숫자가 든 예시를 두면 "숫자를 쓰지 마라"는 지시가
  // 무력해지고, 화면이 붙이는 계산값과 어긋난 서술이 나온다.
  it("톤 예시에 숫자가 없다", () => {
    for (const [key, spec] of entries) {
      expect(spec.example, key).not.toMatch(/\d/);
    }
  });

  it("무료는 4개 (히어로+01 겸용 overview, 02~04)", () => {
    const free = entries.filter(([, s]) => s.tier === "free").map(([k]) => k);
    expect(free.sort()).toEqual(["cautions", "outerVsInner", "overview", "strengths"]);
  });

  it("overview 는 traits 를 정확히 4개 요구한다", () => {
    const trait = { title: "t", body: "b", basis: "근거" };
    const four = [trait, trait, trait, trait];
    const ok = { headline: "h", summary: "s", traits: four };
    expect(SECTIONS.overview.schema("ko").safeParse(ok).success).toBe(true);
    expect(SECTIONS.overview.schema("ko").safeParse({ ...ok, traits: four.slice(1) }).success).toBe(false);
    expect(SECTIONS.overview.schema("ko").safeParse({ ...ok, traits: [...four, trait] }).success).toBe(false);
  });

  // basis 가 없으면 "쉬운 말 → 사주 근거" 흐름이 무너진 채로 통과해버린다.
  it("overview 의 trait 은 basis 없이는 통과하지 않는다", () => {
    const trait = { title: "t", body: "b", basis: "근거" };
    const noBasis = { title: "t", body: "b" };
    const bad = { headline: "h", summary: "s", traits: [noBasis, trait, trait, trait] };
    expect(SECTIONS.overview.schema("ko").safeParse(bad).success).toBe(false);
  });

  it("environment 는 양쪽 조건을 각각 3~4개 요구한다", () => {
    const three = ["a", "b", "c"];
    const ok = {
      energizing: three, draining: three,
      summary: "s", emphasis: "e",
      roles: three, roleNote: "n",
    };
    expect(SECTIONS.environment.schema("ko").safeParse(ok).success).toBe(true);
    expect(SECTIONS.environment.schema("ko").safeParse({ ...ok, draining: ["a", "b"] }).success).toBe(false);
    expect(SECTIONS.environment.schema("ko").safeParse({ ...ok, energizing: [...three, "d", "e"] }).success).toBe(false);
  });

  it("environment 는 직무 예시를 3~5개 요구한다", () => {
    const three = ["a", "b", "c"];
    const ok = {
      energizing: three, draining: three,
      summary: "s", emphasis: "e",
      roles: three, roleNote: "n",
    };
    expect(SECTIONS.environment.schema("ko").safeParse({ ...ok, roles: ["a", "b"] }).success).toBe(false);
    expect(SECTIONS.environment.schema("ko").safeParse({ ...ok, roles: [...three, "d", "e"] }).success).toBe(true);
    expect(SECTIONS.environment.schema("ko").safeParse({ ...ok, roles: [...three, "d", "e", "f"] }).success).toBe(false);
    // roleNote 가 없으면 칩만 남아 근거 없이 직업을 콕 집는 모양이 된다.
    const { energizing, draining, summary, emphasis, roles } = ok;
    const noNote = { energizing, draining, summary, emphasis, roles };
    expect(SECTIONS.environment.schema("ko").safeParse(noNote).success).toBe(false);
  });

  it("decisions 는 네 축을 정확히 요구한다", () => {
    const full = { deciding: "a", venturing: "b", unsure: "c", afterDeciding: "d" };
    expect(SECTIONS.decisions.schema("ko").safeParse(full).success).toBe(true);
    const { deciding, venturing, afterDeciding } = full;
    const missing = { deciding, venturing, afterDeciding };
    expect(SECTIONS.decisions.schema("ko").safeParse(missing).success).toBe(false);
    expect(SECTIONS.decisions.schema("ko").safeParse({ ...full, extra: "e" }).success).toBe(false);
  });

  it("decisions 는 emotion 바로 뒤에 온다 (06)", () => {
    const keys = Object.keys(SECTIONS);
    expect(keys[keys.indexOf("emotion") + 1]).toBe("decisions");
  });

  it("workStyle 은 다섯 축을 정확히 요구한다", () => {
    const full = {
      starting: "a", progressing: "b", collaborating: "c", troubled: "d", performing: "e",
    };
    expect(SECTIONS.workStyle.schema("ko").safeParse(full).success).toBe(true);
    const { starting, progressing, collaborating, performing } = full;
    const missing = { starting, progressing, collaborating, performing };
    expect(SECTIONS.workStyle.schema("ko").safeParse(missing).success).toBe(false);
    expect(SECTIONS.workStyle.schema("ko").safeParse({ ...full, extra: "f" }).success).toBe(false);
  });

  it("workStyle 은 decisions 바로 뒤에 온다 (07)", () => {
    const keys = Object.keys(SECTIONS);
    expect(keys[keys.indexOf("decisions") + 1]).toBe("workStyle");
  });

  it("playbook 은 항목을 정확히 4개 요구한다", () => {
    const item = { title: "t", body: "b" };
    const four = [item, item, item, item];
    expect(SECTIONS.playbook.schema("ko").safeParse(four).success).toBe(true);
    expect(SECTIONS.playbook.schema("ko").safeParse(four.slice(1)).success).toBe(false);
    expect(SECTIONS.playbook.schema("ko").safeParse([...four, item]).success).toBe(false);
  });

  // 카드 레이아웃이 걸린 제약이라 지시문의 "스무 자를 넘기지 마라" 로는 부족하다 —
  // 실제로 넘긴 제목이 픽스처에 들어와 있었다. 스키마가 거절해야 한다.
  it("playbook 제목은 스무 자를 넘기면 거절한다", () => {
    const ok = { title: "가".repeat(20), body: "b" };
    const tooLong = { title: "가".repeat(21), body: "b" };
    expect(SECTIONS.playbook.schema("ko").safeParse([ok, ok, ok, ok]).success).toBe(true);
    expect(SECTIONS.playbook.schema("ko").safeParse([tooLong, ok, ok, ok]).success).toBe(false);
  });

  it("playbook 이 마지막 섹션이다 (13)", () => {
    const keys = Object.keys(SECTIONS);
    expect(keys[keys.length - 1]).toBe("playbook");
  });
});

describe("스키마 팩토리", () => {
  it("SectionContent 타입이 unknown 으로 넓어지지 않는다", () => {
    expectTypeOf<SectionContent<"overview">>().toHaveProperty("headline");
    expectTypeOf<SectionContent<"decisions">>().toHaveProperty("deciding");
    expectTypeOf<SectionContent<"strengths">>().items.toHaveProperty("title");
  });

  it("playbook 제목 상한은 en 에서 36자다", () => {
    const ok = { title: "a".repeat(36), body: "b" };
    const tooLong = { title: "a".repeat(37), body: "b" };
    expect(SECTIONS.playbook.schema("en").safeParse([ok, ok, ok, ok]).success).toBe(true);
    expect(SECTIONS.playbook.schema("en").safeParse([tooLong, ok, ok, ok]).success).toBe(false);
  });
});
