import { describe, expect, it } from "vitest";
import { analyze } from "@/lib/saju-core";
import { flowMonths } from "../pivots";
import { buildFlowContext } from "./facts";
import { buildFlowSectionRequest, flowSystemPrompt } from "./index";
import { FLOW_SECTIONS } from "../sections";
import { STYLE } from "@/app/api/saju/_lib/prompt/style";
import legacy from "@/app/api/saju/_lib/prompt/__fixtures__/ko-system-prompts.json";

const BIRTH = {
  year: 1993, month: 4, day: 12, hour: 9, minute: 20,
  gender: "male", calendar: "solar",
} as const;

function ctxOf(year = 2027) {
  const a = analyze(BIRTH);
  return buildFlowContext(a, year, flowMonths(a, year), "ko");
}

describe("flowSystemPrompt", () => {
  it("시제 중립을 요구한다", () => {
    expect(flowSystemPrompt("ko")).toContain("시제");
  });

  it("구간 이야기를 더 이상 하지 않는다", () => {
    // 구간이 사라졌는데 프롬프트에 남아 있으면 LLM 이 없는 구간을 지어낸다
    expect(flowSystemPrompt("ko")).not.toContain("구간 번호");
  });
});

describe("buildFlowSectionRequest", () => {
  it("사실 블록과 섹션 지시문을 함께 낸다", () => {
    const req = buildFlowSectionRequest(ctxOf(), "months");
    expect(req.user).toContain("[연간]");
    expect(req.user).toContain("[1번째 달]");
    expect(req.user).toContain("[요청 · months]");
  });

  it("변곡점이 [사실] 블록에 실린다 — 07 이 전환 서술을 어디에 쓸지 이 줄이 정한다", () => {
    // 08(변곡점 섹션)이 07 로 흡수되면서 스키마 정의역 대신 [사실] 의 변곡점
    // 표기가 유일한 전달 경로가 됐다 — 연간 줄과 달 블록의 "변곡점: 예" 둘 다.
    const ctx = ctxOf();
    expect(ctx.pivotMonths.length).toBeGreaterThan(0);
    const req = buildFlowSectionRequest(ctx, "months");
    expect(req.user).toContain("변곡점:");
    expect(req.user).toContain("변곡점: 예");
  });

  it("모든 섹션이 요청을 만들 수 있다", () => {
    const ctx = ctxOf();
    for (const key of ["overview","rising","straining","work","relating","money","months","closing"] as const) {
      const req = buildFlowSectionRequest(ctx, key);
      expect(req.system.length, key).toBeGreaterThan(0);
      expect(req.inputSchema, key).toBeTruthy();
    }
  });
});

describe("flowSystemPrompt — 언어", () => {
  it("ko 는 바뀌지 않았다", () => {
    expect(flowSystemPrompt("ko")).toBe(legacy.flow);
  });
  it("ja 는 명리 용어 금지 줄을 ja 사전 용어로 적는다", () => {
    const p = flowSystemPrompt("ja");
    expect(p).toContain("年運, 大運, 月運");
    expect(p).not.toContain("세운, 대운, 월운");
    expect(p).toContain(STYLE.ja.flowHedging[0]);
  });
});

describe("buildFlowSectionRequest — 언어", () => {
  it("ja 흐름 요청은 ja 문체·ja 예시·한자 간지를 싣는다", () => {
    const a = analyze(BIRTH);
    const req = buildFlowSectionRequest(buildFlowContext(a, 2027, flowMonths(a, 2027), "ja"), "overview");
    expect(req.system).toBe(flowSystemPrompt("ja"));
    expect(req.user).toContain(FLOW_SECTIONS.overview.example.ja);
    expect(req.user).toMatch(/올해 간지: [甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]/);
  });
});
