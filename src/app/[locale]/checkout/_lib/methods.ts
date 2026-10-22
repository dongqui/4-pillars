// 타입은 src/lib/payments/config.ts 가 소유한다 — 서버(채널 매핑)와 화면이 같은
// 집합을 봐야 하고, src/lib 이 이 폴더를 import 할 수는 없다.
import type { PaymentMethodId } from "@/lib/payments/config";
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/checkout";
export type { PaymentMethodId };

export interface PaymentMethod {
  id: PaymentMethodId;
  name: string;
  desc: string;
  /** 로고 칩에 들어가는 글자 */
  logo: string;
  /** 로고 칩 배경·글자색. 브랜드 색이라 팔레트 토큰을 쓰지 않는다. */
  logoClass: string;
  badge?: string;
}

/**
 * 순서가 곧 화면 순서다. 각 항목은 config.ts 의 PaymentRequestKind 와 짝지어진다.
 * 이름·설명·로고 글자는 checkout 사전의 methods 가 든다 — 여기는 순서와 브랜드 색만.
 */
const PAYMENT_METHOD_ORDER: { id: PaymentMethodId; logoClass: string }[] = [
  { id: "card", logoClass: "bg-slate-100 text-slate-500" },
  { id: "naver", logoClass: "bg-[#03C75A] text-white" },
  { id: "kakao", logoClass: "bg-[#FEE500] text-[#181600]" },
  { id: "toss", logoClass: "bg-[#0064FF] text-white" },
];

export function paymentMethods(locale: Locale): PaymentMethod[] {
  const m = t(locale).methods;
  return PAYMENT_METHOD_ORDER.map((o) => ({ ...o, ...m[o.id] }));
}
