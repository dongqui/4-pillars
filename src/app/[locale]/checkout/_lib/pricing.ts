// 상수는 src/lib/payments/pricing.ts 가 소유한다 — 주문 생성 API 가 같은 값으로
// 청구 금액을 박아야 하는데, src/lib 이 이 폴더를 import 할 수는 없다.
// 통화 표기도 src/lib/payments/currency.ts 가 소유한다(환불 탭·랜딩과 같은 규칙).
// 여기는 결제 화면의 문구 조립만 남는다.
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/checkout";
import { formatMoney } from "@/lib/payments/currency";
import { creditedTickets, type TicketPackage } from "@/lib/payments/pricing";
export { creditedTickets, type TicketPackage, type TicketPackageId } from "@/lib/payments/pricing";
export { formatMoney };

/** 패키지의 청구 금액. "₩5,000" · "¥700" · "$4.50" — 통화는 패키지가 들고 있다. */
export function formatPrice(pkg: TicketPackage): string {
  return formatMoney(pkg.amount, pkg.currency);
}

/**
 * 장당 단가 한 줄. "장당 ₩769" — 최소 단위에서 반올림한다(원·엔은 정수, 달러는 센트).
 * 적립 장수(보너스 포함)로 나눈다: 묶음의 이득이 단가에 보여야 한다.
 */
export function formatPerTicket(locale: Locale, pkg: TicketPackage): string {
  return t(locale).packages.perTicket(
    formatMoney(pkg.amount / creditedTickets(pkg), pkg.currency),
  );
}
