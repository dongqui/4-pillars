import type { Locale } from "@/i18n/locales";
import type { Element } from "@/lib/saju-core";
import type { Feature, RelationRole } from "@/app/[locale]/map/_data/roles";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type MapMessages = typeof ko;

export const messages: Record<Locale, MapMessages> = { ko, ja, en, zh };

export function t(locale: Locale): MapMessages {
  return messages[locale];
}

/** Role × Feature 15칸의 별명. 구역 배지·마커 칩·목록 행이 쓴다. */
export const displayTitle = (locale: Locale, role: RelationRole, feature: Feature): string =>
  t(locale).roles.titles[role][feature];

/**
 * 구역 헤더의 짧은 이름 — 그 Role 의 기본 상태 별명. 구역 안에는 六合·沖 도 함께 있으므로
 * 엄밀히는 그 구역 전체의 이름은 아니다. 사용자가 나중에 바꿀 수 있게 자리를 따로 둔다.
 */
export const regionName = (locale: Locale, role: RelationRole): string =>
  t(locale).roles.titles[role].none;

/** 목록 행이 그리는 최종 단락. 다리 문장 + 별명 단락을 그 언어의 방식으로 잇는다. */
export function relationNote(
  locale: Locale,
  myElement: Element,
  role: RelationRole,
  feature: Feature,
): string {
  const m = t(locale).notes;
  return m.join(m.bridge[myElement][role], m.nickname[role][feature]);
}
