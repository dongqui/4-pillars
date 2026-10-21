import type { Locale } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";
import type {
  AgeGap,
  Branch,
  Element,
  ElementProfileCopy,
  ElementVerdict,
  Stem,
  StrengthLevel,
  TenGod,
  TenGodGroup,
  TieKind,
  YinYang,
} from "@/lib/saju-core";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type SajuMessages = typeof ko;

export const messages: Record<Locale, SajuMessages> = { ko, ja, en, zh };

export function t(locale: Locale): SajuMessages {
  return messages[locale];
}

/**
 * 엔진 표시명 어댑터. 엔진은 한국어 키로 돌고, 화면에 닿기 직전에 여기서 이름만 바꾼다.
 * 프롬프트 쪽 호출자는 이 어댑터를 거치지 않는다 (P4).
 */
export const stemName = (locale: Locale, stem: Stem): string => common(locale).terms.stem[stem];
export const branchName = (locale: Locale, branch: Branch): string =>
  common(locale).terms.branch[branch];
export const elementName = (locale: Locale, el: Element): string =>
  common(locale).terms.elements[el];
export const yinYangName = (locale: Locale, yy: YinYang): string =>
  common(locale).terms.yinYang[yy];
export const tenGodName = (locale: Locale, g: TenGod): string => common(locale).terms.tenGod[g];
export const tenGodGroupName = (locale: Locale, g: TenGodGroup): string =>
  common(locale).terms.tenGodGroup[g];
export const strengthName = (locale: Locale, s: StrengthLevel): string => t(locale).strength[s];
export const tieName = (locale: Locale, tie: TieKind): string => t(locale).tie[tie];
export const ageGapName = (locale: Locale, a: AgeGap): string => t(locale).ageGap[a];
export const yongsinTag = (locale: Locale, kind: "yongsin" | "huisin", el: Element): string =>
  t(locale).yongsinTag(kind, elementName(locale, el));

/** src/lib/saju-core/element-profile.ts 의 elementProfileCopy 와 같은 모양, 언어별. */
export function elementProfileCopy(locale: Locale, verdict: ElementVerdict): ElementProfileCopy {
  const m = t(locale).elementProfile;
  const dominant = elementName(locale, verdict.dominant);
  const lacking = elementName(locale, verdict.lacking);
  return {
    summary: verdict.isBalanced ? m.balanced : m.summary(dominant, lacking),
    guiin: m.guiin(lacking),
    absentNote: verdict.absent.includes(verdict.lacking) ? m.absentNote(lacking) : null,
  };
}
