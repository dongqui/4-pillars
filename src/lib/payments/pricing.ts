import type { Currency } from "./currency";

/**
 * 이용권 충전 패키지. 주문 생성 API 가 이 표에서 청구 금액과 적립 장수를 박고,
 * 화면은 읽기만 한다 — 두 곳에 숫자를 적어 두면 반드시 어긋난다.
 *
 * amount 를 tickets × 단가로 계산하지 않는 이유: 표시용 단가와 실제 청구 금액은
 * 언제든 갈라질 수 있고(프로모션, 반올림), 청구 금액은 파생값이 아니라 명시값이어야
 * 한다. 반대로 적립 장수는 파생값이라 creditedTickets 한 곳에서만 더한다.
 *
 * Paddle 대시보드에 가격을 두지 않는 것도 같은 이유다 — 거래를 만들 때 이 표의 금액을
 * 카탈로그 없는 가격으로 실어 보낸다. 표를 아는 곳은 여기 하나다.
 */

/**
 * 순서가 곧 화면 순서다. 타입을 배열에서 파생시키는 이유는 PAYMENT_METHOD_IDS 와
 * 같다 — 배열과 유니온을 따로 적으면 한쪽만 고쳐도 컴파일이 통과해 조용히 어긋난다.
 */
export const TICKET_PACKAGE_IDS = ["t1", "t5", "t10"] as const;

export type TicketPackageId = (typeof TICKET_PACKAGE_IDS)[number];

export interface TicketPackage {
  id: TicketPackageId;
  /** amount 의 단위. 금액만 떼어 넘기면 단위를 잃으므로 같이 들고 다닌다. */
  currency: Currency;
  /** 실제 청구 금액. 통화 최소 단위(원·엔·센트)의 명시값이다. */
  amount: number;
  /** 기본 장수 */
  tickets: number;
  /** 묶음 보너스. 화면이 "+N장 더"를 그릴 수 있게 따로 둔다. */
  bonus: number;
}

/**
 * Record 인 이유: id 를 추가하면 여기서 컴파일이 깨진다. 배열로 두면 항목 하나를
 * 빠뜨려도 통과하고, 그 패키지는 런타임에 undefined 로 나타난다.
 */
const TICKETS: Record<TicketPackageId, { tickets: number; bonus: number }> = {
  t1: { tickets: 1, bonus: 0 },
  t5: { tickets: 5, bonus: 1 },
  t10: { tickets: 10, bonus: 3 },
};

/**
 * 통화별 청구 금액. 환율로 계산하지 않고 시장마다 따로 정한 값이다 — 세금 포함가라
 * 화면에 보인 숫자가 그대로 청구된다. 안쪽도 Record 라 통화를 추가하면 세 줄이 다 깨진다.
 * Paddle 최소 결제액(USD 0.70 · JPY 100)을 넘겨야 한다.
 */
const PRICES: Record<TicketPackageId, Record<Currency, number>> = {
  t1: { KRW: 1000, JPY: 150, USD: 100 },
  t5: { KRW: 5000, JPY: 700, USD: 450 },
  t10: { KRW: 10000, JPY: 1300, USD: 850 },
};

export function getPackage(id: TicketPackageId, currency: Currency): TicketPackage {
  return { id, currency, amount: PRICES[id][currency], ...TICKETS[id] };
}

/** 화면 순서대로. */
export function listPackages(currency: Currency): TicketPackage[] {
  return TICKET_PACKAGE_IDS.map((id) => getPackage(id, currency));
}

/** 실제로 지갑에 들어가는 장수. 적립·표시·주문명이 전부 이 함수를 지난다. */
export function creditedTickets(p: { tickets: number; bonus: number }): number {
  return p.tickets + p.bonus;
}

/** 통화를 모르고도 답할 수 있는 적립 장수 — 장수는 시장과 무관하다. */
export function packageTickets(id: TicketPackageId): number {
  return creditedTickets(TICKETS[id]);
}

/**
 * 그 통화의 이용권 한 장 정가. 랜딩의 "한 장에 얼마" 와 환불의 쓴 장수 단가가 같은
 * 값이어야 한다 — 따로 적으면 가격을 바꿀 때 환불만 옛 단가로 남는다.
 */
export function unitPrice(currency: Currency): number {
  return PRICES.t1[currency];
}
