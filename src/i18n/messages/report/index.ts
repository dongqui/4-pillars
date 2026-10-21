import type { Locale } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type ReportMessages = typeof ko;

export const messages: Record<Locale, ReportMessages> = { ko, ja, en, zh };

export function t(locale: Locale): ReportMessages {
  return messages[locale];
}
