import type { Locale } from "@/i18n/locales";
import type { RelationBadge, RelationKind, RelationLabel } from "@/lib/saju-core";
import type { VariantSectionKey } from "@/lib/matches/relation-copy";
import type { RelationTypeId } from "@/lib/matches/relation-types";
import { ko, type FixedSectionKey, type SectionCopy } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type { FixedSectionKey, SectionCopy };
export type RelationMessages = typeof ko;

export const messages: Record<Locale, RelationMessages> = { ko, ja, en, zh };

export function t(locale: Locale): RelationMessages {
  return messages[locale];
}

export const relationLabel = (locale: Locale, type: RelationTypeId): string =>
  t(locale).types[type].label;

/** 고정 역할의 표시명. 대칭 유형과 custom 은 null — 화면이 역할 칸을 그리지 않는다. */
export const roleLabels = (
  locale: Locale,
  type: RelationTypeId,
): readonly [string, string] | null => t(locale).types[type].roles;

export const sectionCopy = (
  locale: Locale,
  type: RelationTypeId,
  section: VariantSectionKey,
): { category: string; title: string } => t(locale).sections[type][section];

export const fixedSectionCopy = (locale: Locale, key: FixedSectionKey): SectionCopy =>
  t(locale).fixedSections[key];

export const relationKindLabel = (locale: Locale, kind: RelationKind): RelationLabel =>
  t(locale).kinds[kind];

export const relationBadgeLabel = (locale: Locale, badge: RelationBadge): RelationLabel =>
  t(locale).badges[badge];
