import { headers } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_HEADER, isLocale, type Locale } from "./locales";

/**
 * 깊은 서버 컴포넌트와 api 핸들러가 현재 언어를 읽는 자리. 페이지·레이아웃은
 * `params.locale` 이 있으니 그걸 쓴다. 헤더는 proxy 가 얹는다 — 페이지는 경로 접두사에서,
 * api 는 locale 쿠키에서. next/headers 를 읽으므로 서버 전용이다.
 */
export async function getLocale(): Promise<Locale> {
  const v = (await headers()).get(LOCALE_HEADER);
  return isLocale(v) ? v : DEFAULT_LOCALE;
}
