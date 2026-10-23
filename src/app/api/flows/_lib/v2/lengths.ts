import type { Locale } from "@/i18n/locales";
import { scaleMax, scaleMin, scaleTitle } from "@/i18n/length";

/**
 * v2 스키마의 글자수 범위(ko 기준). 스키마(schema.ts)와 지시문(prompts.ts)이 **같은 값**을
 * 읽는다 — 지시문은 문서를 복사한 문자열이라 숫자가 손으로 적혀 있었는데, 두 곳이
 * 어긋나면 모델이 지시대로 써도 스키마에 떨어진다.
 */
export const V2_LENGTHS = {
  headline: [15, 55],
  monthHeadline: [8, 45],
  /** closing 항목 제목 — 카드 제목이라 제목 배율(TITLE_SCALE)을 쓴다 */
  closingTitle: [6, 30],
} as const;

export type V2LengthKey = keyof typeof V2_LENGTHS;

/** 그 언어에 맞게 배율을 곱한 [min, max]. 상한만 배율대로, 하한은 1 미만 배율만(i18n/length.ts). */
export function v2Range(locale: Locale, key: V2LengthKey): readonly [number, number] {
  const [min, max] = V2_LENGTHS[key];
  const scaledMax = key === "closingTitle" ? scaleTitle(locale, max) : scaleMax(locale, max);
  return [scaleMin(locale, min), scaledMax];
}

/** 지시문에 찍는 "15~55자" 꼴. */
export function v2RangeText(locale: Locale, key: V2LengthKey): string {
  const [min, max] = v2Range(locale, key);
  return `${min}~${max}자`;
}
