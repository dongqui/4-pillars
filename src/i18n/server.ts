import { headers } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_HEADER, isLocale, type Locale } from "./locales";

/**
 * 요청 헤더에서 현재 언어를 읽는다. 헤더는 proxy 가 얹는다 — 페이지는 경로 접두사에서,
 * api 는 locale 쿠키에서. 없거나 이상하면 ko.
 *
 * route handler 는 `req.headers` 가 손에 있으니 이 함수를 직접 쓴다. `headers()` 는
 * 요청 스코프 밖(테스트)에서 던지므로 핸들러 테스트가 NextRequest 만으로 돌 수 있게 한다.
 */
export function localeFromHeaders(h: Headers): Locale {
  const v = h.get(LOCALE_HEADER);
  return isLocale(v) ? v : DEFAULT_LOCALE;
}

/** 깊은 서버 컴포넌트가 현재 언어를 읽는 자리. 페이지·레이아웃은 `params.locale` 을 쓴다. */
export async function getLocale(): Promise<Locale> {
  return localeFromHeaders(await headers());
}
