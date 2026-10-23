import { describe, expect, it } from "vitest";
import { buildFlowReportUserV2, EXAMPLES, flowReportSystemV2 } from "./prompts";
import { LOCALES } from "@/i18n/locales";
import { STYLE } from "@/app/api/saju/_lib/prompt/style";
import legacy from "@/app/api/saju/_lib/prompt/__fixtures__/ko-system-prompts.json";
import { buildFlowGenerationInput } from "./input";
import { makeEvidenceFixture } from "./__fixtures__/reports";

const input = buildFlowGenerationInput({
  flowYear: 2027, relation: "future",
  snapshot: { career: "student", relationship: "crushing", mainConcern: "romance", reference: "current_baseline", asOf: "2026-09-16T00:00:00.000Z" },
  evidence: makeEvidenceFixture(),
});

describe("buildFlowReportUserV2", () => {
  const user = buildFlowReportUserV2(input, "ko");
  it("[입력 데이터] 다음에 입력 JSON 이 그대로 있다", () => {
    expect(user).toContain(`[입력 데이터]\n${JSON.stringify(input, null, 2)}\n[입력 데이터 끝]`);
  });
  it("프롬프트가 부르는 키가 JSON 에 있다", () => {
    expect(user).toContain('"careerSituation": "student"');
    expect(user).toContain('"relationshipSituation": "crushing"');
  });
  it("조립 설명 문구가 남지 않는다", () => {
    expect(user).not.toContain("서버에서 직렬화한");
    expect(user).not.toContain("선택된 예시 JSON");
  });
  it("문체 예시 3종이 실린다", () => {
    expect(user).toContain("표현은 수월하지만 동시 진행이 부담인 경우");
    expect((user.match(/"case":/g) ?? []).length).toBe(3);
  });
  it("crushing·complicated 규칙이 실린다", () => {
    expect(user).toContain("crushing:");
    expect(user).toContain("complicated:");
  });
});
it("시스템 프롬프트는 문서 첫 줄로 시작한다", () => {
  expect(flowReportSystemV2("ko").startsWith("당신은 한국어 연간 사주 풀이를 작성하는 편집자다.")).toBe(true);
});

describe("지시문의 글자수 범위", () => {
  // 지시문은 문서를 복사한 문자열이라 숫자가 손으로 적혀 있었다. 스키마와 두 곳에서
  // 어긋나면 모델이 지시대로 써도 스키마에 떨어지므로 같은 상수에서 찍는다.
  it("스키마와 같은 상수에서 나온다", () => {
    expect(buildFlowReportUserV2(input, "zh")).toContain("11~39자");
    expect(buildFlowReportUserV2(input, "en")).toContain("15~138자");
    expect(buildFlowReportUserV2(input, "ko")).toContain("15~55자");
    expect(buildFlowReportUserV2(input, "en")).toContain("6~54자"); // closing title: TITLE_SCALE
    expect(buildFlowReportUserV2(input, "ko")).not.toContain("~138자");
  });
});

describe("flowReportSystemV2 — 언어", () => {
  it("ko 는 바뀌지 않았다", () => {
    expect(flowReportSystemV2("ko")).toBe(legacy.flowV2);
  });
  it("ja 는 です・ます 문체와 ja 용어 줄을 쓴다", () => {
    const p = flowReportSystemV2("ja");
    expect(p).toContain(STYLE.ja.flowRegister);
    expect(p).not.toContain("합니다체");
    expect(p).toContain("日干");
    expect(p.startsWith("당신은 일본어 연간 사주 풀이를 작성하는 편집자다.")).toBe(true);
  });
});

describe("EXAMPLES — 언어", () => {
  it("ja 지시문은 ja 예시 세 사례를 싣고 ko 사례를 싣지 않는다", () => {
    const user = buildFlowReportUserV2(input, "ja");
    expect(user).toContain(EXAMPLES.ja);
    expect(user).not.toContain("표현은 수월하지만 동시 진행이 부담인 경우");
    expect((user.match(/"case":/g) ?? []).length).toBe(3);
  });
  it("네 언어 예시가 JSON 이고 세 사례이며 ja·en·zh 에 한글이 없다", () => {
    for (const l of LOCALES) {
      const arr = JSON.parse(EXAMPLES[l]) as { case: string; fields: Record<string, string> }[];
      expect(arr, l).toHaveLength(3);
      for (const c of arr) expect(Object.keys(c.fields).sort()).toEqual(["action", "caution", "headline", "opportunity"]);
      if (l !== "ko") expect(EXAMPLES[l], l).not.toMatch(/\p{Script=Hangul}/u);
      expect(EXAMPLES[l], l).not.toMatch(/\d/);
    }
  });
});
