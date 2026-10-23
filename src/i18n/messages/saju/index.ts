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
import { BRANCHES, STEMS, isBranch, isStem } from "@/lib/saju-core";
import { ko } from "./ko";
import { BRANCH_PINYIN, STEM_PINYIN } from "./pinyin";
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
 *
 * P4 부터 [사실] 블록(프롬프트)도 이 어댑터를 쓴다 — 모델이 사실 블록에서 읽는 글자,
 * 문체 블록의 금지 목록, 화면의 글자가 언어마다 같은 한 벌이어야 한다(스펙 §5).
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
export const genderName = (locale: Locale, g: "male" | "female"): string =>
  common(locale).terms.gender[g];

/**
 * 간지 표기. ko 는 한글(`갑자`), ja·zh 는 한자(`甲子`), en 은 한자 + 핀인(`甲子 (Jia-Zi)`).
 * [사실] 블록이 쓴다 — 화면의 간지는 common.terms.stem/branch 가 따로 맡는다.
 */
export function pillarName(locale: Locale, p: { korean: string; hanja: string }): string {
  if (locale === "ko") return p.korean;
  if (locale !== "en") return p.hanja;
  const [s, b] = Array.from(p.korean);
  const pinyin =
    s && b && isStem(s) && isBranch(b) ? ` (${STEM_PINYIN[s]}-${BRANCH_PINYIN[b]})` : "";
  return `${p.hanja}${pinyin}`;
}

/** 한글 두 글자 간지 문자열만 있는 호출자용(대운·세운·월운). 한자는 엔진 표에서 조립한다. */
export function pillarNameOf(locale: Locale, korean: string): string {
  const [s, b] = Array.from(korean);
  if (!s || !b || !isStem(s) || !isBranch(b)) return korean;
  return pillarName(locale, { korean, hanja: `${STEMS[s].hanja}${BRANCHES[b].hanja}` });
}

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

/** 오행의 영문 슬러그 — 화면의 색 토큰·CSS 클래스 키다. 한글 키를 라우트 코드에 적지 않으려고 여기 둔다. */
export type ElementSlug = "wood" | "fire" | "earth" | "metal" | "water";
export const ELEMENT_ORDER: readonly Element[] = ["목", "화", "토", "금", "수"];
const ELEMENT_SLUG: Record<Element, ElementSlug> = { 목: "wood", 화: "fire", 토: "earth", 금: "metal", 수: "water" };
export const elementSlug = (el: Element): ElementSlug => ELEMENT_SLUG[el];

/** 음양 판정. 라우트 코드에 한글 리터럴("양")을 적지 않으려고 여기 둔다. */
export const isYang = (yy: YinYang): boolean => yy === "양";
