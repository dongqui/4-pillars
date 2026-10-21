import type { Locale } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type SupportMessages = typeof ko;

export const messages: Record<Locale, SupportMessages> = { ko, ja, en, zh };

export function t(locale: Locale): SupportMessages {
  return messages[locale];
}
