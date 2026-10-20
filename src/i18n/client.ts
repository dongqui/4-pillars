"use client";

import { usePathname } from "next/navigation";
import { DEFAULT_LOCALE, type Locale } from "./locales";
import { localeFromPath } from "./path";

/** 클라이언트 컴포넌트가 현재 언어를 읽는 자리. URL 접두사가 유일한 진실이라 컨텍스트가 없다. */
export function useLocale(): Locale {
  return localeFromPath(usePathname() ?? "/") ?? DEFAULT_LOCALE;
}
