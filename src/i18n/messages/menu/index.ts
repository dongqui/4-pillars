import type { Locale } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type MenuMessages = typeof ko;

export const messages: Record<Locale, MenuMessages> = { ko, ja, en, zh };

export function t(locale: Locale): MenuMessages {
  return messages[locale];
}
