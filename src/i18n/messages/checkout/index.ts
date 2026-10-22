import type { Locale } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type CheckoutMessages = typeof ko;

export const messages: Record<Locale, CheckoutMessages> = { ko, ja, en, zh };

export function t(locale: Locale): CheckoutMessages {
  return messages[locale];
}
