import { DEFAULT_LOCALE, isLocale, type Locale } from "./locales";
import { CLOSED_FALLBACK, isOpenLocale, toOpenLocale } from "./open";

// `/` 에서 언어를 고르는 순수 함수들. proxy 가 쓴다.

/**
 * `ja,en-US;q=0.9` → q 내림차순으로 훑어 주 언어가 **열어 둔** 언어인 첫 항목. 없으면 null.
 * 닫아 둔 언어(closed.ts)는 건너뛴다. 그것밖에 없었으면 대체 언어(en)다 — ko 로 떨어뜨리지 않는다.
 */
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
  let sawClosed = false;
  for (const r of ranked) {
    const primary = r.tag.split("-")[0];
    if (!isLocale(primary)) continue;
    if (isOpenLocale(primary)) return primary;
    sawClosed = true;
  }
  return sawClosed ? CLOSED_FALLBACK : null;
}

const COUNTRY_LOCALE: Record<string, Locale> = {
  KR: "ko",
  JP: "ja",
  CN: "zh",
  TW: "zh",
  HK: "zh",
  SG: "zh",
};

/** 접속 국가(ISO 3166-1 alpha-2) → 언어. 모르는 나라와 닫아 둔 언어의 나라는 en, 값이 없으면 null. */
export function localeFromCountry(country: string | null | undefined): Locale | null {
  if (!country) return null;
  return toOpenLocale(COUNTRY_LOCALE[country.toUpperCase()] ?? "en");
}

/**
 * 쿠키(사용자가 전환기로 고른 값이 늘 이김) → 접속 국가 → Accept-Language → ko.
 * 위치를 언어보다 앞에 두는 것은 결정 사항이다 (스펙 §1).
 * 닫아 둔 언어의 쿠키는 대체 언어(en)로 읽는다 — 다음 단계로 넘기지 않는다(그 사람은 그 언어를 골랐다).
 */
export function resolveLocale(i: {
  cookie?: string | null;
  country?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(i.cookie)) return toOpenLocale(i.cookie);
  return localeFromCountry(i.country) ?? parseAcceptLanguage(i.acceptLanguage) ?? DEFAULT_LOCALE;
}
