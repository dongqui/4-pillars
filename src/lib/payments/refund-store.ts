import { sql as neonSql, type SqlClient } from "@/lib/db";
import { parseCurrency, type Currency } from "./currency";
import { parseProvider } from "./market";
import { refundWindowStart, type RefundablePurchase } from "./refund";

const sql = neonSql as unknown as SqlClient;

export interface RefundCandidate extends RefundablePurchase {
  purchaseId: string;
  userId: string;
  paymentId: string;
}

/** DB 행 → RefundCandidate. 컬럼 이름을 아는 유일한 곳이다. bigint 는 문자열로(toPendingOrder 와 같은 판단). */
export function toRefundCandidate(r: Record<string, unknown>): RefundCandidate {
  return {
    purchaseId: String(r.id),
    userId: String(r.user_id),
    paymentId: String(r.payment_id ?? ""),
    status: String(r.status),
    amount: Number(r.amount),
    // 기본값으로 채우지 않는다(toPendingOrder 와 같은 판단). null 이면 isRefundable 이 막는다.
    currency: parseCurrency(r.currency),
    provider: parseProvider(r.provider),
    tickets: r.tickets == null ? null : Number(r.tickets),
    remaining: r.remaining == null ? null : Number(r.remaining),
    paidAt: r.paid_at == null ? null : new Date(r.paid_at as string | Date),
  };
}

/**
 * 환불 실행 직전에 행을 다시 읽는다 — 클라이언트가 보낸 금액은 받지 않고 여기서 계산한다.
 * user_id 를 함께 거는 이유: purchases.id 는 순번 bigint 라 번호를 올려 가며 남의 결제를 훑을 수 있다.
 */
export async function findRefundCandidate(
  purchaseId: string,
  userId: string,
  client: SqlClient = sql,
): Promise<RefundCandidate | null> {
  const rows = await client`
    SELECT id, user_id, payment_id, status, amount, currency, provider, tickets, remaining, paid_at
      FROM purchases
     WHERE id = ${purchaseId}::bigint AND user_id = ${userId}::bigint
  `;
  const row = rows[0];
  return row ? toRefundCandidate(row) : null;
}

/**
 * 환불 실행. 적립(confirmPurchaseAndCredit)의 정확한 역이다.
 *
 * ⚠️ CTE 한 문장인 이유는 적립과 같다 — Neon HTTP 드라이버에 대화형 트랜잭션이 없어 세 테이블을
 * 나누면 그 사이에 프로세스가 죽었을 때 "돈은 돌려줬는데 이용권은 남은" 상태가 생긴다.
 *
 * WHERE 가 곧 환불 가능 조건이다(isRefundable 과 같은 셋). 동시 요청 두 개는 status='paid'
 * 조건으로 한쪽만 통과한다. 0행은 실패가 아니라 "환불할 수 없는 결제" — 남의 것·7일 경과·
 * 이미 환불·전부 사용을 가르지 않는다(가르면 id 로 존재 여부를 훑을 수 있다).
 *
 * 지갑 잔액이 remaining 보다 작은 비정상 행(백필 뒤 잔액이 바뀐 경우)은 0012 의 balance CHECK 가
 * 문장 전체를 롤백한다 — 호출자에게 예외로 나간다.
 *
 * remaining 을 함께 걸어 읽은 뒤 바뀐 행은 0행으로 접는다 — 그 사이 이용권을 썼으면 환불액이 틀리므로
 * 409 로 돌려보내 다시 읽게 한다. (안 걸면 지갑은 지금 remaining 만큼 깎이는데 refund_amount 는
 * 읽을 때의 값으로 남아, 쓴 장수만큼 1,000원이 더 돌아간다.)
 *
 * 환불액(amount)은 호출자가 findRefundCandidate 로 읽은 행에서 refundAmount 로 계산한 값이다.
 * 여기서 다시 계산하지 않는 이유: SQL 안에서 가격 규칙을 또 적으면 규칙을 아는 곳이 둘이 된다.
 */
export async function executeRefund(
  a: { purchaseId: string; userId: string; amount: number; remaining: number; now: Date },
  client: SqlClient = sql,
): Promise<{ paymentId: string; remaining: number } | null> {
  const rows = await client`
    WITH target AS (
      UPDATE purchases
         SET status = 'refunded', refunded_at = now(), refund_amount = ${a.amount}
       WHERE id = ${a.purchaseId}::bigint AND user_id = ${a.userId}::bigint
         AND status = 'paid' AND remaining > 0 AND remaining = ${a.remaining}
         AND paid_at >= ${refundWindowStart(a.now)}
      RETURNING id, user_id, remaining, payment_id
    ), wallet AS (
      UPDATE ticket_wallets w
         SET balance = w.balance - t.remaining, updated_at = now()
        FROM target t
       WHERE w.user_id = t.user_id
      RETURNING w.balance
    ), ledger AS (
      INSERT INTO ticket_entries (user_id, delta, reason, purchase_id)
      SELECT user_id, -remaining, 'refund', id FROM target
      RETURNING id
    )
    SELECT t.payment_id, t.remaining FROM target t
  `;
  const row = rows[0];
  if (!row) return null;
  return { paymentId: String(row.payment_id), remaining: Number(row.remaining) };
}

/**
 * 제공자 환불 호출(포트원 취소·Paddle 조정 생성)이 실패한 시각. status 는 refunded 그대로 둔다 —
 * DB 차감은 끝났고, 운영자가 콘솔에서 마저 하면 맞춰진다. 되돌리지 않는 이유는 설계 문서의 "실행" 절 참고.
 */
export async function markRefundFailed(purchaseId: string, client: SqlClient = sql): Promise<void> {
  await client`
    UPDATE purchases SET refund_failed_at = now() WHERE id = ${purchaseId}::bigint
  `;
}

/** 거절된 환불 한 건. 운영자에게 알릴 재료다. */
export interface RejectedRefund {
  purchaseId: string;
  userId: string;
  /** 결제액과 그 통화. 모르는 통화는 null — 알림에는 숫자만 적힌다. */
  amount: number;
  currency: Currency | null;
  tickets: number | null;
  /** 환불 실행 때 적어 둔 환불액. Paddle 이 돌려주지 않은 돈이다. */
  refundAmount: number;
}

/**
 * Paddle 이 접수했던 환불을 거절했다(adjustment.updated 웹훅). 실패 시각을 찍고 그 행을 돌려준다.
 *
 * `refund_failed_at IS NULL` 을 거는 것이 요점이다 — 웹훅은 같은 이벤트를 다시 보낼 수 있고,
 * 이 조건이 "처음 한 번만 행을 돌려준다" 를 보장한다. 호출자는 행이 나왔을 때만 티켓과 메일을
 * 만들므로 이벤트 ID 를 기억하는 테이블 없이도 알림이 한 번만 간다.
 *
 * status 는 refunded 그대로 둔다. 이용권도 되돌리지 않는다 — 포트원 취소 실패와 같은 판단이다:
 * "돈은 안 나갔는데 이용권이 사라진" 상태는 운영자가 맞출 수 있지만, 반대는 되돌리기 어렵다.
 */
export async function markRefundRejected(
  paymentId: string,
  client: SqlClient = sql,
): Promise<RejectedRefund | null> {
  const rows = await client`
    UPDATE purchases SET refund_failed_at = now()
     WHERE payment_id = ${paymentId} AND status = 'refunded' AND refund_failed_at IS NULL
    RETURNING id, user_id, amount, currency, tickets, refund_amount
  `;
  const r = rows[0];
  if (!r) return null;
  return {
    purchaseId: String(r.id),
    userId: String(r.user_id),
    amount: Number(r.amount),
    currency: parseCurrency(r.currency),
    tickets: r.tickets == null ? null : Number(r.tickets),
    refundAmount: Number(r.refund_amount ?? 0),
  };
}
