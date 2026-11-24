import type { Locale } from "@/i18n/locales";

/**
 * 우리 언어 → Paddle 결제창의 언어 코드.
 *
 * Record 인 이유: 언어를 추가하면 여기서 컴파일이 깨진다. 넘기지 않으면 Paddle 이 브라우저
 * 언어로 고르는데, 그러면 일본어 화면에서 연 결제창이 영어로 뜰 수 있다.
 * 중국어는 Paddle 이 간체·번체를 가른다 — 우리 zh 는 간체다.
 */
const PADDLE_LOCALE: Record<Locale, string> = {
  ko: "ko",
  ja: "ja",
  en: "en",
  zh: "zh-Hans",
};

export function paddleLocale(locale: Locale): string {
  return PADDLE_LOCALE[locale];
}
