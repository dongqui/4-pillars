import type { Locale } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type LegalMessages = typeof ko;

export const messages: Record<Locale, LegalMessages> = { ko, ja, en, zh };

export function t(locale: Locale): LegalMessages {
  return messages[locale];
}
