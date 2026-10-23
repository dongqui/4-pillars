// 생성된 본문이 그 언어의 글자 체계로 쓰였는지 — 언어별 샘플 평가(scripts/locale-sample-eval.mts)의
// 자동 검사다. 품질 판정이 아니라 "엉뚱한 언어로 쓰지 않았다" 만 본다. 품질은 사람이 읽는다.

import type { Locale } from "@/i18n/locales";

export type CheckLocale = Locale;

const HANGUL = /\p{Script=Hangul}/u;
const KANA = /[぀-ヿ]/u;
const HAN = /\p{Script=Han}/u;

export interface ScriptCheck {
  ok: boolean;
  reason?: string;
}

/**
 * ko: 한글이 있다. ja: 가나가 있고 한글이 없다(한자는 있어도 된다). zh: 한자가 있고 가나·한글이
 * 없다. en: 한글·가나·한자가 없다. 짧은 라틴 고유명사·영문 약어는 어느 언어에서도 허용한다.
 */
export function scriptCheck(locale: CheckLocale, text: string): ScriptCheck {
  const hangul = HANGUL.test(text);
  const kana = KANA.test(text);
  const han = HAN.test(text);
  switch (locale) {
    case "ko":
      return hangul ? { ok: true } : { ok: false, reason: "한글이 없다" };
    case "ja":
      if (hangul) return { ok: false, reason: "한글이 섞였다" };
      return kana ? { ok: true } : { ok: false, reason: "가나가 없다" };
    case "zh":
      if (hangul) return { ok: false, reason: "한글이 섞였다" };
      if (kana) return { ok: false, reason: "가나가 섞였다" };
      return han ? { ok: true } : { ok: false, reason: "한자가 없다" };
    case "en":
      if (hangul || kana || han) return { ok: false, reason: "CJK 글자가 섞였다" };
      return { ok: true };
  }
}

/** 값 트리의 모든 문자열 잎. 길이·글자 체계 검사의 재료다. */
export function stringLeaves(v: unknown, path = ""): { path: string; value: string }[] {
  if (typeof v === "string") return [{ path, value: v }];
  if (Array.isArray(v)) return v.flatMap((x, i) => stringLeaves(x, `${path}[${i}]`));
  if (v && typeof v === "object") {
    return Object.entries(v as Record<string, unknown>).flatMap(([k, x]) =>
      stringLeaves(x, path ? `${path}.${k}` : k),
    );
  }
  return [];
}
