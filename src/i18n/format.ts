import type { Locale } from "./locales";

/**
 * 언어별 숫자·날짜·시각 포맷터. `Intl`·`toLocaleString` 을 쓰지 않는다 —
 * 서버와 브라우저의 ICU 가 다르면 같은 값이 다른 문자열이 되어 하이드레이션이 깨진다
 * (checkout/_lib/pricing.ts 와 같은 이유). 통화는 여기 없다: 통화는 언어가 아니라
 * 시장(결제 공급자)에 붙는 값이라 P5 에서 따로 간다.
 */

export function formatNumber(_locale: Locale, n: number): string {
  const [int, frac] = String(n).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return frac === undefined ? grouped : `${grouped}.${frac}`;
}

const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatDate(locale: Locale, d: { y: number; m: number; d: number }): string {
  switch (locale) {
    case "ko":
      return `${d.y}년 ${d.m}월 ${d.d}일`;
    case "ja":
    case "zh":
      return `${d.y}年${d.m}月${d.d}日`;
    case "en":
      return `${EN_MONTHS[d.m - 1]} ${d.d}, ${d.y}`;
  }
}

/** h 는 0–23. ko·en 은 12시간제(0시→12, 12시→12), ja·zh 는 24시간제. 분은 두 자리. */
export function formatTime(locale: Locale, t: { h: number; m: number }): string {
  const mm = String(t.m).padStart(2, "0");
  if (locale === "ja" || locale === "zh") return `${t.h}:${mm}`;
  const pm = t.h >= 12;
  const h12 = t.h % 12 === 0 ? 12 : t.h % 12;
  return locale === "ko" ? `${pm ? "오후" : "오전"} ${h12}:${mm}` : `${h12}:${mm} ${pm ? "PM" : "AM"}`;
}

/** 연·월만. 흐름의 기간 문구("2027년 2월 초부터 …")가 쓴다. */
export function formatYearMonth(locale: Locale, d: { y: number; m: number }): string {
  switch (locale) {
    case "ko":
      return `${d.y}년 ${d.m}월`;
    case "ja":
    case "zh":
      return `${d.y}年${d.m}月`;
    case "en":
      return `${EN_MONTHS[d.m - 1]} ${d.y}`;
  }
}
