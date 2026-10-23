import type { Locale } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";
import { strengthName } from "@/i18n/messages/saju";
import { ko, type StyleMessages } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type { StyleMessages };

export const STYLE: Record<Locale, StyleMessages> = { ko, ja, en, zh };

const quoted = (xs: readonly string[]): string => xs.map((x) => `"${x}"`).join(", ");

/**
 * 그 언어의 금지 사주 용어 목록. 사실 블록에 찍히는 글자(사전 어댑터)와 같은 한 벌이어야
 * 하므로 사전에서 런타임으로 뽑고, 사전에 없는 것(extraTerms)만 손으로 더한다(스펙 §3.1).
 *
 * 오행 이름은 넣지 않는다 — "금방"·"Earth" 처럼 일상어와 구분할 수 없어 측정(countTerms)을
 * 망친다. 프롬프트의 금지 줄은 elementsPhrase 로 따로 적는다. 중화도 같은 이유로 뺀다.
 */
export function termsOf(locale: Locale): string[] {
  const T = common(locale).terms;
  const list = [
    T.dayMaster,
    ...Object.values(T.tenGod),
    ...Object.values(T.tenGodGroup),
    T.fiveElements,
    T.tenGods,
    T.stems,
    T.branches,
    T.chart,
    strengthName(locale, "신강"),
    strengthName(locale, "신약"),
    T.yongsin,
    T.huisin,
    T.daeun,
    T.sewun,
    T.wolun,
    ...STYLE[locale].extraTerms,
  ];
  return [...new Set(list)];
}

/** 절대 규칙 4 의 어미 부분 — `${금지} 대신 ${경향} 같은 경향으로 쓴다.` */
export function hedgingRule(locale: Locale): string {
  const s = STYLE[locale];
  return `${quoted(s.forbiddenEndings)} 대신 ${quoted(s.hedging)} 같은 경향으로 쓴다.`;
}

/** "## 문체" 의 금지 용어 줄에 들어가는 용어 나열 — ko: 일간·십성(비견·식신·정재·편관…)·오행(목화토금수)·… */
export function termsPhrase(locale: Locale): string {
  const T = common(locale).terms;
  const s = STYLE[locale];
  const four = [T.tenGod.비견, T.tenGod.식신, T.tenGod.정재, T.tenGod.편관].join("·");
  return [
    T.dayMaster,
    `${T.tenGods}(${four}…)`,
    `${T.fiveElements}(${s.elementsPhrase})`,
    T.stems,
    T.branches,
    s.ganji,
    T.chart,
    s.strengthTerm,
    T.yongsin,
    T.huisin,
    T.daeun,
    T.sewun,
  ].join("·");
}

/**
 * 출력 언어를 한 번 더 못박는 문장. ko 는 빈 문자열 — ko 프롬프트는 바뀌지 않는다.
 *
 * 평가(docs/superpowers/outputs/2026-10-24-llm-locale-samples.md)에서 en 리포트 overview 와
 * ja 흐름 v2 가 **한국어로** 나왔다. [사실]·[요청]·지시문이 전부 한국어라 시스템 프롬프트 첫 줄의
 * 언어 선언만으로는 모델이 한국어로 끌려간다. 그래서 문체 절 첫 줄과 요청 끝(outputLanguageBlock)
 * 두 곳에서 다시 말한다.
 */
export function outputLanguageRule(locale: Locale): string {
  if (locale === "ko") return "";
  const lang = STYLE[locale].language;
  const extra = { ja: " 한자는 일본어 표기의 일부라 써도 된다.", zh: " 간체 한자로 쓴다.", en: " 한자·가나도 쓰지 않는다 — 로마자로만 쓴다." }[locale];
  return `모든 필드 값을 ${lang}로만 쓴다. [사실]·[요청] 블록과 지시문이 한국어로 적혀 있어도 답은 ${lang}다. 한글을 한 글자도 섞지 않는다.${extra}`;
}

/** 요청(user) 끝에 붙는 블록. ko 는 빈 문자열이라 호출자가 붙이지 않는다. */
export function outputLanguageBlock(locale: Locale): string {
  const rule = outputLanguageRule(locale);
  return rule ? `[출력 언어]
${rule}` : "";
}

/** 리포트·궁합·흐름 v1 시스템 프롬프트의 "## 문체" 절 본문(제목 제외). ko 는 기존 문자열과 글자 단위로 같다. */
export function styleBlock(locale: Locale): string {
  const s = STYLE[locale];
  const rule = outputLanguageRule(locale);
  return [
    ...(rule ? [`- ${rule}`] : []),
    `- ${s.register}`,
    `- ${s.address}`,
    "- 추상적인 덕담 대신 알아볼 수 있는 생활 장면으로 쓴다.",
    "- 명리를 전혀 모르는 사람이 사전 없이 한 번에 읽히는 문장으로 쓴다.",
    `- 사주 용어를 쓰지 마라. ${termsPhrase(locale)} 같은 말은 서술에 넣지 않는다. [사실] 블록의 용어는 판단 근거일 뿐, 옮겨 적으라는 뜻이 아니다. 근거는 용어 대신 ${quoted(s.plainExamples)} 처럼 일상어로 풀어 쓴다.`,
    "- 예외는 하나뿐이다 — 섹션 지시문이 용어를 쓰라고 명시적으로 요구하면 그 섹션에서만 쓴다.",
    "- 한 리포트 안에서 같은 문장·같은 비유를 반복하지 않는다.",
  ].join("\n");
}

export { quoted };
