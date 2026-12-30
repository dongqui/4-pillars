import type { Locale } from "./locales";

/**
 * 지금 **닫아 둔** 언어. 언어를 열고 닫는 유일한 자리다.
 * zh 는 2026-12-30 에 닫았다 — 로그인이 Google 뿐이라 중국 본토 사용자가 가입할 방법이 없다.
 *
 * 닫혀 있으면: `/zh/…` 는 같은 자리의 영어로 302, `/` 의 언어 판별(쿠키·접속 국가·Accept-Language)이
 * 그 언어 대신 영어를 고르고, 언어 전환기·사이트맵·대체 URL(hreflang)에서 빠진다.
 * 사전·프롬프트·법률 문서·가격표와 이미 쌓인 행은 그대로 둔다 — 배열에서 지우면 그대로 다시 열린다.
 *
 * 상수가 아니라 함수인 이유는 lib/maps/enabled.ts 와 같다: 테스트가 연 상태를 계속 검증한다(vi.mock).
 * 기본 언어(ko)와 대체 언어(en)는 넣지 않는다 — open.test.ts 가 막는다.
 */
export function closedLocales(): readonly Locale[] {
  return ["zh"];
}
