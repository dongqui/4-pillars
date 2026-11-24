import { t as common } from "@/i18n/messages/common";
import type { Currency } from "@/lib/payments/currency";
import type { ServiceDetail, ServiceOption } from "./types";

/**
 * 티켓·메일에 적는 대상 라벨. 운영자가 읽는 글이라 한국어 고정이다 — 화면 문구(언어별)는
 * i18n/messages/support 가 같은 재료로 따로 조립한다. 서버에서만 부른다.
 */
const DELETED = "삭제된 항목";

function detailLabel(d: ServiceDetail): string {
  switch (d.kind) {
    case "full_report":
      return `리포트 · ${d.profileName ?? DELETED}`;
    case "compatibility":
      return `궁합 · ${d.names ? `${d.names[0]} × ${d.names[1]}` : DELETED}`;
    case "consultation":
      return `상담 · ${d.deleted ? DELETED : (d.title ?? "제목 없는 상담")}`;
    case "yearly_flow":
      return `${d.year === null ? "한 해의 흐름" : `${d.year} 한 해의 흐름`} · ${d.profileName ?? DELETED}`;
    case "map":
      return `관계 지도 · ${d.centerName}`;
    case "other":
      return "기타";
  }
}

export function optionLabel(o: ServiceOption): string {
  return detailLabel(o.detail);
}

/**
 * 목록(toPurchaseOption)과 같은 "이용권 N장 · M원". 금액은 그 결제의 통화로 적는다 —
 * 운영자가 읽는 글이라 한국어 표기다(원화는 "5,000원", 그 밖은 "¥700"·"$4.50").
 */
export function purchaseLabel(tickets: number | null, amount: number, currency: Currency): string {
  return `${tickets === null ? "이용권" : `이용권 ${tickets}장`} · ${common("ko").price(amount, currency)}`;
}
