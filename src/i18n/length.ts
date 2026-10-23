import type { Locale } from "./locales";

/**
 * 언어별 글자수 배율. LLM 출력 스키마의 글자수 제약은 전부 한국어 기준으로 맞춰져
 * 있는데, 같은 내용이 영어로는 글자수가 두 배 반이고 중국어로는 세 글자 중 두 글자다.
 * 그대로 두면 영어 섹션이 상한에, 중국어 하한에 걸려 통째로 버려진다(스펙 §4).
 *
 * en 2.5: "복잡한 상황의 핵심을 빠르게 파악해요"(19자) ↔ "Quickly grasps the heart of a
 * complex situation"(47자). zh 0.7: "快速抓住复杂局面的核心"(11자). ja 는 한국어와 비슷하다.
 * 평가(scripts/locale-sample-eval.mts)에서 비율이 상한의 0.9 를 넘는 언어가 있으면 조정한다.
 */
export const LENGTH_SCALE: Record<Locale, number> = { ko: 1, ja: 1, zh: 0.7, en: 2.5 };

/**
 * 제목 전용 배율. 히어로의 둥근 칩, 마지막 카드 넉 장, 상담 목록 한 줄처럼
 * **화면 폭이 상한을 정한** 필드에 쓴다 — 본문 배율대로 영어 50자를 허용하면 칩이
 * 문장이 된다. 영어 36자("Careful observer who acts late" 가 30자)면 칩에 들어간다는
 * 추정이었는데, 평가(2026-10-24)에서 en 핵심 성향 제목이 37자로 1.8배(36자)에 걸려 섹션이 버려졌다 —
 * 2.2배(44자)로 올렸다. 넘치면 화면이 아니라 이 값을 내린다.
 */
export const TITLE_SCALE: Record<Locale, number> = { ko: 1, ja: 1, zh: 0.7, en: 2.2 };

const scaled = (n: number, factor: number): number => Math.max(1, Math.round(n * factor));

/** 상한. 배율을 그대로 곱한다. */
export const scaleMax = (locale: Locale, n: number): number => scaled(n, LENGTH_SCALE[locale]);

/**
 * 하한. **1 보다 큰 배율은 곱하지 않는다.** 하한은 빈 값·한 단어를 막는 장치지 분량
 * 유도가 아니다 — 영어 하한을 2.5배로 올리면 흐름 v2 의 열두 달 제목 중 하나가
 * 짧다는 이유로 이용권을 쓴 리포트 전체가 스키마에서 떨어진다(한 호출이 전체를 낸다).
 */
export const scaleMin = (locale: Locale, n: number): number =>
  scaled(n, Math.min(1, LENGTH_SCALE[locale]));

/** 제목 상한. TITLE_SCALE 을 곱한다. */
export const scaleTitle = (locale: Locale, n: number): number => scaled(n, TITLE_SCALE[locale]);
