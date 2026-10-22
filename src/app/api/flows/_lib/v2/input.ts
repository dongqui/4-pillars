import { careerTitle, type ContextSnapshot, type YearRelation } from "@/lib/flows/context";
import type { Evidence } from "./facts";
import { PROMPT_BUNDLE_VERSION } from "./prompts";

/** 프롬프트 문서 §3 의 모양. 키 이름은 문서를 따른다 — 시스템·user 프롬프트가 그 이름을 직접 부른다. */
export interface FlowGenerationInput {
  request: { flowYear: number; selectedYearRelation: YearRelation; careerTitle: string; promptBundleVersion: number };
  personalContext: {
    reference: ContextSnapshot["reference"];
    careerSituation: ContextSnapshot["career"];
    relationshipSituation: ContextSnapshot["relationship"];
    mainConcern: ContextSnapshot["mainConcern"];
    asOf: string;
  };
  evidence: Evidence;
}

export function buildFlowGenerationInput(a: {
  flowYear: number; relation: YearRelation; snapshot: ContextSnapshot; evidence: Evidence;
}): FlowGenerationInput {
  return {
    request: {
      flowYear: a.flowYear, selectedYearRelation: a.relation,
      // 프롬프트는 한국어(P4) — 화면만 사전을 본다. 그래서 여기는 "ko" 고정.
      careerTitle: careerTitle("ko", a.snapshot.career), promptBundleVersion: PROMPT_BUNDLE_VERSION,
    },
    personalContext: {
      reference: a.snapshot.reference,
      careerSituation: a.snapshot.career, relationshipSituation: a.snapshot.relationship,
      mainConcern: a.snapshot.mainConcern, asOf: a.snapshot.asOf,
    },
    evidence: a.evidence,
  };
}
