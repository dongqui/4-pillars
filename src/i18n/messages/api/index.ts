import type { Locale } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type ApiMessages = typeof ko;
/** 핸들러가 돌려줄 수 있는 오류 키 — 사전의 ko 키 집합이 곧 타입이다. */
export type ApiErrorKey = keyof typeof ko.errors;

export const messages: Record<Locale, ApiMessages> = { ko, ja, en, zh };

export function t(locale: Locale): ApiMessages {
  return messages[locale];
}
