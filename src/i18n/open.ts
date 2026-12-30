import { closedLocales } from "./closed";
import { LOCALES, type Locale } from "./locales";

// "지원 언어"(LOCALES — 사전과 프롬프트가 있는 언어)와 "열어 둔 언어"(손님을 받는 언어)는 다르다.
// 스위치는 closed.ts 하나고, 여기는 그것을 읽는 순수 함수들이다. Next 에 의존하지 않는다 —
// proxy 와 클라이언트 양쪽에서 쓴다.

/** 닫힌 언어를 찾아온 사람을 보내는 언어. */
export const CLOSED_FALLBACK: Locale = "en";

export function isOpenLocale(locale: Locale): boolean {
  return !closedLocales().includes(locale);
}

/** 열어 둔 언어. 순서는 LOCALES 를 따른다(전환기의 표시 순서). */
export function openLocales(): Locale[] {
  return LOCALES.filter(isOpenLocale);
}

/** 닫힌 언어면 대체 언어로, 아니면 그대로. */
export function toOpenLocale(locale: Locale): Locale {
  return isOpenLocale(locale) ? locale : CLOSED_FALLBACK;
}
