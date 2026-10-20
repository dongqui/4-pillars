import { isLocale, type Locale } from "./locales";

// Next 에 의존하지 않는 순수 함수들 — proxy 와 클라이언트 양쪽에서 쓴다.

/** `/ja/report?x=1` → `ja`. 첫 세그먼트가 지원 언어가 아니면 null. */
export function localeFromPath(path: string): Locale | null {
  const first = path.split(/[/?#]/)[1];
  return isLocale(first) ? first : null;
}

/** 경로 부분(쿼리·해시 제외)의 언어 접두사를 뗀다. 최소 `/`. */
export function stripLocale(path: string): string {
  if (localeFromPath(path) === null) return path;
  const rest = path.replace(/^\/[^/?#]+/, "");
  return rest.startsWith("/") ? rest : `/${rest}`;
}

/**
 * 내부 경로에 언어 접두사를 붙인다. 외부 URL·앵커·mailto·tel, `/api/…`, 이미 접두사가
 * 있는 경로(다른 언어라도 — 전환기가 이 성질에 기댄다)는 그대로 돌려준다.
 */
export function localePath(locale: Locale, path: string): string {
  if (path.includes("://") || /^(#|mailto:|tel:)/.test(path)) return path;
  if (path === "/api" || path.startsWith("/api/") || path.startsWith("/api?")) return path;
  if (localeFromPath(path) !== null) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** 현재 경로(쿼리·해시 포함)를 다른 언어의 같은 자리로. */
export function switchLocalePath(pathWithQuery: string, target: Locale): string {
  const m = /^([^?#]*)(.*)$/.exec(pathWithQuery)!;
  const bare = stripLocale(m[1] || "/");
  return localePath(target, bare) + m[2];
}
