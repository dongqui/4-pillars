import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { MODELS, modelFor, type Pipeline } from "./models";

const PIPELINES: Pipeline[] = ["report", "match", "flow", "consult"];

describe("모델 표", () => {
  // 지금은 전부 pro 다. 평가(scripts/locale-sample-eval.mts) 결과를 보고 칸을 바꾼다 —
  // 바꾸는 데 코드 변경이 한 줄이어야 한다는 것이 이 표의 존재 이유다.
  it("네 파이프라인 × 네 언어가 전부 채워져 있다", () => {
    expect(Object.keys(MODELS).sort()).toEqual([...PIPELINES].sort());
    for (const p of PIPELINES) {
      for (const l of LOCALES) {
        expect(MODELS[p][l], `${p}/${l}`).toMatch(/^deepseek-/);
      }
    }
  });

  it("지금은 전부 deepseek-v4-pro 다", () => {
    expect(modelFor("report", "ja")).toBe("deepseek-v4-pro");
    expect(modelFor("consult", "ko")).toBe("deepseek-v4-pro");
  });
});
