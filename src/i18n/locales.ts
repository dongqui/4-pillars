/**
 * 지원 언어. 순서가 곧 언어 전환기의 표시 순서다.
 *
 * 배열에서 타입을 파생시키는 이유는 payments/pricing.ts 의 TICKET_PACKAGE_IDS 와 같다 —
 * 배열과 유니온을 따로 적으면 한쪽만 고쳐도 컴파일이 통과해 조용히 어긋난다.
 */
export const LOCALES = ["ko", "ja", "en", "zh"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "ko";

/** proxy 가 응답에 심고, `/` 판별과 접두사 없는 경로의 복원에 쓰는 쿠키. */
export const LOCALE_COOKIE = "locale";

/**
 * proxy 가 상류 요청에 얹는 헤더. 서버 컴포넌트·api 핸들러는 getLocale() 로 읽는다.
 * proxy 는 매칭되는 모든 요청에서 이 헤더를 덮어쓴다 — 클라이언트가 보낸 값은 믿지 않는다.
 */
export const LOCALE_HEADER = "x-locale";

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/**
 * DB 행의 locale 컬럼을 좁힌다. 모르는 값은 ko 다 — 지원 목록에서 빠진 언어의 옛 행
 * 하나 때문에 화면이 깨지게 두지 않는다(matches.toRelationType 과 같은 판단).
 */
export function localeOrDefault(v: unknown): Locale {
  return isLocale(v) ? v : DEFAULT_LOCALE;
}
