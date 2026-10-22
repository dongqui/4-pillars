// 화면 섹션의 번호·라벨·제목을 정하는 유일한 자리.
//
// 제목이 두 출처에서 온다 — 유형 무관 다섯(01·02·04·05·08)은 고정, 유형별
// 다섯은 유형×섹션 카피. 둘 다 `relations` 사전이 언어별로 들고 있고(ko 는 relation-copy
// 의 복사본), 여기서는 번호만 붙인다. 이걸 JSX 안에서 섞으면 번호와 제목이 조건문에 흩어진다.

import type { Locale } from "@/i18n/locales";
import { fixedSectionCopy, sectionCopy, type FixedSectionKey } from "@/i18n/messages/relations";
import type { RelationInput } from "@/lib/matches/relation-types";
import { VARIANT_SECTION_KEYS, type VariantSectionKey } from "@/lib/matches/relation-copy";

/**
 * 화면 섹션 열 개. 콜 키(일곱 개)와 다른 축이다 — bond 한 콜이 eachSide·change 두
 * 화면을 만든다.
 *
 * VariantSectionKey 를 유니온 안에 그대로 넣어 부분집합 관계를 타입이 붙들게 한다.
 * 따로 나열하면 두 목록이 어긋나도 컴파일이 통과한다.
 */
export type ScreenSectionKey =
  | "verdict" // 01
  | "chemistry" // 02
  | "eachSide" // 04
  | "change" // 05
  | "triggers" // 08
  | VariantSectionKey; // 03 · 06 · 07 · 09 · 10

export interface SectionHeadingView {
  no: string;
  category: string;
  /** null = 제목이 카피가 아니라 내용에서 온다. 01 은 verdict.headline 을 제목으로 쓴다. */
  title: string | null;
}

/** 화면에 그려지는 순서. MatchBody 가 이 순서대로 세로로 쌓는다. */
export const SCREEN_SECTION_ORDER = [
  "verdict",
  "chemistry",
  "closeness",
  "eachSide",
  "change",
  "presence",
  "continuity",
  "triggers",
  "recovery",
  "advice",
] as const satisfies readonly ScreenSectionKey[];

/** 유형과 무관하게 고정인 다섯의 번호. 문구는 relations 사전의 fixedSections. */
const FIXED_NO = {
  verdict: "01",
  chemistry: "02",
  eachSide: "04",
  change: "05",
  triggers: "08",
} as const satisfies Record<FixedSectionKey, string>;

const VARIANT_NO = {
  closeness: "03",
  presence: "06",
  continuity: "07",
  recovery: "09",
  advice: "10",
} as const satisfies Record<VariantSectionKey, string>;

export function matchSectionHeadings(
  locale: Locale,
  relation: RelationInput,
): Record<ScreenSectionKey, SectionHeadingView> {
  const out = {} as Record<ScreenSectionKey, SectionHeadingView>;
  for (const key of Object.keys(FIXED_NO) as FixedSectionKey[]) {
    out[key] = { no: FIXED_NO[key], ...fixedSectionCopy(locale, key) };
  }
  // 유형이 없으면 기타 카피로 물러선다 — relationCopy() 와 같은 판단.
  const type = relation.type ?? "custom";
  for (const key of VARIANT_SECTION_KEYS) {
    out[key] = { no: VARIANT_NO[key], ...sectionCopy(locale, type, key) };
  }
  return out;
}
