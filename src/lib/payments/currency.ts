/**
 * 결제 통화. 금액은 어디서나 **통화 최소 단위의 정수**다 — KRW·JPY 는 소수 자리가 없어
 * 원·엔 그대로고, USD 는 센트다. purchases.amount(int) 가 그대로 받는다.
 *
 * 타입을 배열에서 파생시키는 이유는 TICKET_PACKAGE_IDS 와 같다 — 배열과 유니온을 따로
 * 적으면 한쪽만 고쳐도 컴파일이 통과해 조용히 어긋난다.
 */
export const CURRENCIES = ["KRW", "JPY", "USD"] as const;

export type Currency = (typeof CURRENCIES)[number];

/** 표시할 때 최소 단위를 몇 자리 내려 찍는가. Paddle 이 받는 금액 문자열과 같은 기준이다. */
const DECIMALS: Record<Currency, 0 | 2> = { KRW: 0, JPY: 0, USD: 2 };

const SYMBOL: Record<Currency, string> = { KRW: "₩", JPY: "¥", USD: "$" };

/**
 * DB 의 text 열·요청 본문에서 온 값을 닫힌 집합으로 좁힌다. 모르는 값은 null —
 * 호출자가 막다른 쪽(확정 실패·환불 불가)으로 접는다. 기본 통화로 채우지 않는다:
 * 모르는 통화를 KRW 로 읽으면 금액의 단위가 바뀐다.
 */
export function parseCurrency(v: unknown): Currency | null {
  return (CURRENCIES as readonly unknown[]).includes(v) ? (v as Currency) : null;
}

/**
 * 1000,"KRW" → "1,000" · 850,"USD" → "8.50". 기호도 단위도 없다 — 사전이 "원"·"円" 을 붙인다.
 *
 * Intl·toLocaleString 을 쓰지 않는 이유: 런타임 ICU 유무에 따라 구분자가 달라져
 * 서버와 브라우저가 다른 문자열을 낸다(하이드레이션 불일치).
 */
export function formatDigits(amount: number, currency: Currency): string {
  const minor = Math.round(amount);
  const decimals = DECIMALS[currency];
  const unit = 10 ** decimals;
  const whole = Math.floor(minor / unit)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (decimals === 0) return whole;
  return `${whole}.${(minor % unit).toString().padStart(decimals, "0")}`;
}

/** "₩1,000" · "¥150" · "$4.50". 결제 화면의 표기다. */
export function formatMoney(amount: number, currency: Currency): string {
  return `${SYMBOL[currency]}${formatDigits(amount, currency)}`;
}
