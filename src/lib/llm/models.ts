import type { Locale } from "@/i18n/locales";

/** LLM 을 부르는 네 파이프라인. 표의 한 축이다. */
export type Pipeline = "report" | "match" | "flow" | "consult";

/**
 * 파이프라인 × 언어 → 모델. 언어별로 모델을 고를 수 있는 자리다(스펙 §6).
 *
 * 지금은 전부 pro 다. flash 는 객체형 content 섹션에서 tool arguments 를 깨진 JSON 으로
 * 내놓아 12개 중 5개가 스키마에서 떨어졌고, pro 는 같은 입력에서 12/12 통과했다
 * (docs/superpowers/outputs/2026-07-30-* 비교). DeepSeek 의 일본어 품질은 미지수라
 * 평가(scripts/locale-sample-eval.mts)를 보고 칸을 바꾼다 — 그때 바뀌는 코드는 이 표 한 줄이다.
 *
 * 리포트와 상담을 따로 둘 수 있어야 한다는 옛 결정(상담 CONSULT_MODEL 을 리포트 MODEL 과
 * 분리)은 이 표의 pipeline 축으로 살아 있다. 리포트는 한 번 쓰고 오래 남는 글이고
 * 상담은 짧은 대화 턴이라 한쪽만 내리고 싶은 날이 온다.
 *
 * ⚠️ 값은 DB 의 model 컬럼에 그대로 기록된다. 바꾸면 기존 행과 다른 모델의 서술이
 * 같은 캐시 키 아래 섞이므로, 바꿀 때 섹션 version 도 함께 올릴지 검토한다.
 */
export const MODELS: Record<Pipeline, Record<Locale, string>> = {
  report: { ko: "deepseek-v4-pro", ja: "deepseek-v4-pro", en: "deepseek-v4-pro", zh: "deepseek-v4-pro" },
  match: { ko: "deepseek-v4-pro", ja: "deepseek-v4-pro", en: "deepseek-v4-pro", zh: "deepseek-v4-pro" },
  flow: { ko: "deepseek-v4-pro", ja: "deepseek-v4-pro", en: "deepseek-v4-pro", zh: "deepseek-v4-pro" },
  consult: { ko: "deepseek-v4-pro", ja: "deepseek-v4-pro", en: "deepseek-v4-pro", zh: "deepseek-v4-pro" },
};

export const modelFor = (pipeline: Pipeline, locale: Locale): string => MODELS[pipeline][locale];
