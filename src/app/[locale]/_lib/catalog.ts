import type { Locale } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";
import { t } from "@/i18n/messages/landing";
import { FEATURE_COST, FEATURE_IDS, type Feature } from "@/lib/tickets/features";
import { currencyFor } from "@/lib/payments/market";
import { unitPrice } from "@/lib/payments/pricing";

/**
 * 랜딩이 파는 것들의 목록. 숫자를 직접 적지 않는 것이 요점이다 —
 * 가격은 이용권 한 장 값(t1 패키지)에서, 유료 항목은 FEATURE_IDS 에서 파생된다.
 * 결제 쪽 표를 고치면 랜딩이 따라오거나 컴파일이 깨진다.
 */

/**
 * 이용권 n장의 값을 그 언어의 시장 통화로. 화면에 "1,000원" 을 적어 두면 t1 가격을 바꿀 때
 * 랜딩만 남는다. 통화는 언어가 정한다(market.ts) — ja 는 엔, en·zh 는 달러로 찍힌다.
 */
function ticketsPriceLabel(locale: Locale, tickets: number): string {
  const currency = currencyFor(locale);
  return common(locale).price(tickets * unitPrice(currency), currency);
}

/** 히어로의 "개당 1,000원" 이 여기서 나온다. */
export function ticketPriceLabel(locale: Locale): string {
  return ticketsPriceLabel(locale, 1);
}

export interface MenuItem {
  title: string;
  desc: string;
  /** 가격표에 찍히는 문구. 무료 항목은 "무료" 그대로다. */
  price: string;
  paid: boolean;
  href: string;
}

/**
 * 유료 항목의 링크. Record<Feature, …> 라 features.ts 에 서비스를 추가하면 여기서
 * 컴파일이 깨진다 — 랜딩에 없는 상품이 조용히 팔리는 일을 막는다. 제목·설명은
 * landing 사전의 catalog 가 같은 키로 들고 있어 거기서도 깨진다.
 */
const PAID_HREF: Record<Feature, string> = {
  full_report: "/report",
  compatibility: "/match",
  consultation: "/consult",
  yearly_flow: "/flow",
};

/**
 * 유료 항목 하나의 가격표 문구. 홈의 카드 배지가 쓴다 — 랜딩의 catalog 와
 * 같은 식(단가 × 장당 가격)이라 결제 표를 고치면 두 화면이 같이 따라온다.
 */
export function featurePriceLabel(locale: Locale, id: Feature): string {
  return ticketsPriceLabel(locale, FEATURE_COST[id]);
}

/** 무료 먼저(관계 지도는 /home 에서만 연다 — 랜딩에서는 걷었다), 그다음 FEATURE_IDS 순서대로. */
export function catalog(locale: Locale): MenuItem[] {
  const m = t(locale).catalog;
  return [
    { ...m.character, price: common(locale).free, paid: false, href: "/funnel?step=name" },
    ...FEATURE_IDS.map((id) => ({
      ...m[id],
      href: PAID_HREF[id],
      price: featurePriceLabel(locale, id),
      paid: true,
    })),
  ];
}
