import type { Locale } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type LoadingMessages = typeof ko;

export const messages: Record<Locale, LoadingMessages> = { ko, ja, en, zh };

export function t(locale: Locale): LoadingMessages {
  return messages[locale];
}
