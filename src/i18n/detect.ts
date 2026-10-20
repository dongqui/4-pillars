import { DEFAULT_LOCALE, isLocale, type Locale } from "./locales";

// `/` 에서 언어를 고르는 순수 함수들. proxy 가 쓴다.

/** `ja,en-US;q=0.9` → q 내림차순으로 훑어 주 언어가 지원 언어인 첫 항목. 없으면 null. */
export function parseAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => /^\s*q=([\d.]+)/.exec(p)).find(Boolean);
      return { tag: tag.trim().toLowerCase(), q: q ? Number(q[1]) : 1, i };
    })
    .filter((r) => r.tag && r.tag !== "*" && r.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const r of ranked) {
    const primary = r.tag.split("-")[0];
    if (isLocale(primary)) return primary;
  }
  return null;
}

const COUNTRY_LOCALE: Record<string, Locale> = {
  KR: "ko",
  JP: "ja",
  CN: "zh",
  TW: "zh",
  HK: "zh",
  SG: "zh",
};

/** 접속 국가(ISO 3166-1 alpha-2) → 언어. 모르는 나라는 en, 값이 없으면 null. */
export function localeFromCountry(country: string | null | undefined): Locale | null {
  if (!country) return null;
  return COUNTRY_LOCALE[country.toUpperCase()] ?? "en";
}

/**
 * 쿠키(사용자가 전환기로 고른 값이 늘 이김) → 접속 국가 → Accept-Language → ko.
 * 위치를 언어보다 앞에 두는 것은 결정 사항이다 (스펙 §1).
 */
export function resolveLocale(i: {
  cookie?: string | null;
  country?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(i.cookie)) return i.cookie;
  return localeFromCountry(i.country) ?? parseAcceptLanguage(i.acceptLanguage) ?? DEFAULT_LOCALE;
}
