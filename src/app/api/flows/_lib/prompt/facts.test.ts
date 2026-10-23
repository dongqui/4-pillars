import { describe, expect, it } from "vitest";
import { analyze, type SajuAnalysis } from "@/lib/saju-core";
import { flowMonths } from "../pivots";
import { buildFlowContext, flowFacts } from "./facts";

const BIRTH = {
  year: 1993, month: 4, day: 12, hour: 9, minute: 20,
  gender: "male", calendar: "solar",
} as const;

const YEARS = [2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031];

function ctxOf(year = 2027) {
  const a = analyze(BIRTH);
  return buildFlowContext(a, year, flowMonths(a, year), "ko");
}

/** flowFacts 출력을 달 블록 단위로 쪼갠다. blocks[i] 는 (i+1)번째 달이다. */
function monthBlocks(text: string): string[] {
  return text.split(/\n\n(?=\[\d+번째 달\])/).filter((b) => /^\[\d+번째 달\]/.test(b));
}

describe("buildFlowContext", () => {
  it("12개 달의 사실을 낸다", () => {
    expect(ctxOf().months).toHaveLength(12);
  });

  it("첫 달의 vsPrev 는 null 이다", () => {
    expect(ctxOf().months[0].vsPrev).toBeNull();
  });

  it("대운 위치는 초반·중반·후반 중 하나다", () => {
    expect(["초반", "중반", "후반"]).toContain(ctxOf().year.daeunPhase);
  });
});

describe("buildFlowContext · pivotMonths 배선", () => {
  // ctx.pivotMonths 를 ctx.months 에서 다시 뽑아 비교하면 같은 buildFlowContext
  // 호출 결과를 자기 자신과 비교하는 꼴이라, pivot 배선이 깨져도(엉뚱한 소스를
  // 베끼거나 인덱스가 밀려도) 항상 통과한다. flowMonths 를 독립적으로 다시 불러
  // "진짜 변곡점"을 구하고, 그 값과 견준다.
  it("pivotMonths 와 months[].pivot 은 flowMonths 가 고른 변곡점과 일치한다", () => {
    const a = analyze(BIRTH);
    for (const y of YEARS) {
      const fm = flowMonths(a, y);
      const expected = fm.filter((m) => m.pivot).map((m) => m.index);
      const ctx = buildFlowContext(a, y, fm, "ko");
      expect(ctx.pivotMonths).toEqual(expected);
      expect(ctx.months.filter((m) => m.pivot).map((m) => m.index)).toEqual(expected);
    }
  });
});

describe("flowFacts", () => {
  it("신강약을 넘긴다 — 숫자 필터가 이 줄을 날리고 있었다", () => {
    // LLM 이 신강/신약을 모른 채 쓰면 02·03 이 전부 일반론이 된다
    expect(flowFacts(ctxOf())).toMatch(/신강|중화|신약/);
  });

  it("오행 분포와 십성 분포를 라벨로 넘긴다", () => {
    const text = flowFacts(ctxOf());
    expect(text).toContain("오행 분포:");
    expect(text).toContain("두드러지는 힘:");
  });

  it("연도와 달력 월 숫자를 넘기지 않는다", () => {
    // 프롬프트에 연도가 남으면 "시점을 지어내지 마라" 는 규칙보다 그 숫자가 이긴다
    const text = flowFacts(ctxOf());
    expect(text).not.toMatch(/\d{4}년/);
    expect(text).not.toMatch(/\d+월/);
  });

  it("달을 순번으로 가리킨다", () => {
    expect(flowFacts(ctxOf())).toContain("[1번째 달]");
    expect(flowFacts(ctxOf())).toContain("[12번째 달]");
  });

  it("변곡점 표시는 정확히 그 달에만 붙는다", () => {
    // "어딘가에 변곡점: 예 가 있다" 만 보면 엉뚱한 달에 붙어도 통과한다.
    // flowMonths 로 독립적으로 구한 변곡점 집합과 달 블록 단위로 대조한다.
    const a: SajuAnalysis = analyze(BIRTH);
    for (const y of YEARS) {
      const fm = flowMonths(a, y);
      const pivotIdx = new Set(fm.filter((m) => m.pivot).map((m) => m.index));
      const ctx = buildFlowContext(a, y, fm, "ko");
      const blocks = monthBlocks(flowFacts(ctx));
      expect(blocks).toHaveLength(12);
      blocks.forEach((block, i) => {
        const idx = i + 1;
        if (pivotIdx.has(idx)) expect(block).toContain("변곡점: 예");
        else expect(block).not.toContain("변곡점: 예");
      });
    }
  });

  it("대운이 바뀌는 해면 전환을 별도 사실로 남긴다", () => {
    // 초·중·말 하나로 뭉개면 그 해의 가장 큰 배경 변화가 사실에서 사라진다
    const a = analyze(BIRTH);
    const withSwitch = YEARS.map((y) => buildFlowContext(a, y, flowMonths(a, y), "ko")).find(
      (c) => c.year.daeunSwitch !== null,
    );
    if (withSwitch) expect(flowFacts(withSwitch)).toContain("배경 전환:");
  });
});

describe("언어별 용어표", () => {
  it("ja 는 올해·배경 간지가 한자고 용어가 사전 표기다", () => {
    const a = analyze(BIRTH);
    const ctx = buildFlowContext(a, 2027, flowMonths(a, 2027), "ja");
    expect(ctx.year.sewun).toMatch(/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/);
    expect(ctx.year.daeun).toMatch(/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/);
    const text = flowFacts(ctx);
    expect(text).toContain("日干:");
    expect(text).not.toMatch(/비겁|식상|재성|관성|인성/);
    expect(text).toMatch(/比劫|食傷|財星|官星|印星/);
  });

  it("ko 는 바뀌지 않는다", () => {
    const a = analyze(BIRTH);
    const text = flowFacts(buildFlowContext(a, 2027, flowMonths(a, 2027), "ko"));
    expect(text).toContain("올해 간지: ");
    expect(text).toMatch(/올해 간지: [가-힣]{2}\n/);
  });
});

describe("작용 줄의 용어", () => {
  // 리뷰(2026-10-24): "작용: 일지와 충" 의 자리 이름과 관계 종류는 사전 용어(branchAt·tieName)다 —
  // 금지 목록은 冲/Clash 를 찍는데 [사실] 이 "충" 을 보여 주면 대조가 안 된다(스펙 §5).
  it("ja 의 작용 줄은 자리·관계가 사전 표기고 ko 는 그대로다", () => {
    const a = analyze(BIRTH);
    const ja = YEARS.flatMap((y) => buildFlowContext(a, y, flowMonths(a, y), "ja").months.flatMap((m) => m.interactions));
    expect(ja.length).toBeGreaterThan(0);
    for (const line of ja) expect(line).not.toMatch(/년지|월지|일지|시지|세운|대운|충|형|파|해|육합|원진/);
    expect(ja.some((l) => /[年月日時]支와 |年運와 |大運와 /.test(l))).toBe(true); // 조사 "와" 는 지시문 쪽이라 한국어 그대로
    const ko = buildFlowContext(a, 2027, flowMonths(a, 2027), "ko").months.flatMap((m) => m.interactions);
    for (const line of ko) expect(line).toMatch(/^(년지|월지|일지|시지|세운|대운)와 (육합|충|형|해|파|원진)$/);
  });
});
