import type { Locale } from "@/i18n/locales";
import type { Currency } from "./currency";

/**
 * 시장: 언어 → 통화 → 제공자.
 *
 * 제공자가 언어가 아니라 **통화의 함수**인 이유: 주문 생성 요청은 화면이 보여 준 통화를
 * 싣고, 서버는 그 통화로 가격표를 읽고 제공자를 고른다. 서버가 쿠키의 언어로 통화를
 * 다시 고르면, 탭 두 개가 다른 언어일 때 "본 가격 ≠ 청구 가격" 이 된다.
 */
export const PROVIDERS = ["portone", "paddle"] as const;

export type Provider = (typeof PROVIDERS)[number];

/**
 * Record 인 이유: 언어를 추가하면 여기서 컴파일이 깨진다 — 시장이 정해지지 않은 언어가
 * 조용히 원화로 팔리는 일을 막는다. zh 가 USD 인 것은 위챗페이가 USD 단건을 승인 없이
 * 열기 때문이다(알리페이·CNY 는 하지 않는다).
 */
const CURRENCY: Record<Locale, Currency> = { ko: "KRW", ja: "JPY", en: "USD", zh: "USD" };

/** 원화만 포트원(NHN KCP)이다. 나머지는 Paddle 이 판매자(Merchant of Record)로 받는다. */
const PROVIDER: Record<Currency, Provider> = { KRW: "portone", JPY: "paddle", USD: "paddle" };

export function currencyFor(locale: Locale): Currency {
  return CURRENCY[locale];
}

export function providerFor(currency: Currency): Provider {
  return PROVIDER[currency];
}

/**
 * purchases.provider(text)를 좁힌다. 옛 'tosspayments' 행과 빈 값은 null —
 * 그 행은 조회할 곳도 환불을 걸 곳도 없으므로 호출자가 막다른 쪽으로 접는다.
 */
export function parseProvider(v: unknown): Provider | null {
  return (PROVIDERS as readonly unknown[]).includes(v) ? (v as Provider) : null;
}
