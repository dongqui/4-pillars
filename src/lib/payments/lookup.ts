/**
 * 제공자 조회 결과의 공통 모양. 확정 로직(confirm.ts)은 이것만 보고 포트원과 Paddle 을
 * 구분하지 않는다 — 각 제공자 파일이 자기 응답을 이 모양으로 접어 돌려준다.
 *
 * 상태를 여기서 세 갈래로 미리 접는 이유: 제공자마다 상태 이름과 개수가 다르고,
 * "모르는 상태가 생기면 컴파일이 깨진다" 는 보장(switch + never)은 그 상태 목록을 아는
 * 파일에서만 걸 수 있다.
 */
export interface PaymentLookup {
  /**
   * paid: 돈이 잡혔다. dead: 실패·취소로 끝났다 — 행을 내린다.
   * waiting: 아직 결제 전이지만 죽지도 않았다 — 행을 건드리지 않고 물러난다.
   */
  state: "paid" | "dead" | "waiting";
  /** 제공자가 말하는 통화 코드. 주문 행의 통화와 문자열로 견준다. */
  currency: string;
  /** 통화 최소 단위. 주문 행의 amount 와 견준다. */
  total: number;
  /** 제공자 콘솔에서 되짚을 ID. purchases.provider_txn_id 에 남는다. */
  transactionId: string | null;
}
