import { z } from "zod";
import type { ConfirmResult } from "@/lib/payments/confirm";

/**
 * Paddle 웹훅 본문 중 우리가 쓰는 부분. data 의 모양은 이벤트마다 달라 느슨하게 받고,
 * 이벤트를 가른 뒤 필요한 필드만 좁힌다.
 *
 * 금액·통화·거래 상태를 여기서 읽지 않는 것이 요점이다 — 확정은 거래 ID 만 넘겨받아
 * Paddle 에 다시 조회한다. 본문을 믿지 않으면 본문을 위조할 이유도 없다.
 */
const eventSchema = z.object({
  event_type: z.string().min(1),
  data: z.record(z.string(), z.unknown()),
});

const transactionSchema = z.object({ id: z.string().min(1) });

const adjustmentSchema = z.object({
  id: z.string().min(1),
  action: z.string(),
  status: z.string(),
  transaction_id: z.string().min(1),
});

export interface PaddleWebhookDeps {
  /** 서명 검증. 원문과 Paddle-Signature 헤더를 그대로 받는다. 던지지 않는다. */
  verify(rawBody: string, signature: string | null): boolean;
  confirm(paymentId: string): Promise<ConfirmResult>;
  /**
   * 접수했던 환불을 Paddle 이 거절했다. 처음 처리했으면 true, 이미 처리한 것이면 false.
   * 어느 쪽이든 200 이다 — 가르는 것은 "티켓을 한 장만 만든다" 는 구현의 몫이다.
   */
  refundRejected(transactionId: string, adjustmentId: string): Promise<boolean>;
}

export interface PaddleWebhookResult {
  status: number;
  body: { ok: boolean; reason?: string };
}

/**
 * paid 와 completed 를 둘 다 받는다. paid 가 몇 초 먼저 오고, 그때 적립하는 편이 사용자에게
 * 빠르다. completed 는 그 뒤에 와서 already 로 닫힌다 — 확정이 멱등이라 겹쳐도 해롭지 않다.
 */
const PAID_EVENTS: readonly string[] = ["transaction.paid", "transaction.completed"];

/** created 도 본다 — 조정이 만들어지는 순간 이미 거절 상태일 수 있다. */
const ADJUSTMENT_EVENTS: readonly string[] = ["adjustment.created", "adjustment.updated"];

const OK: PaddleWebhookResult = { status: 200, body: { ok: true } };
const INVALID_BODY: PaddleWebhookResult = {
  status: 400,
  body: { ok: false, reason: "invalid_body" },
};

/**
 * Paddle 발 결제 확정과 환불 거절.
 *
 * 상태코드가 곧 재시도 지시다(포트원 웹훅과 같은 규칙):
 *  - 200: 더 볼 것 없음 (처리했거나, 재시도해도 결과가 같음)
 *  - 400: 우리가 받아들일 수 없는 요청 (서명 실패·모양 불일치)
 *  - 500: 일시 장애. Paddle 이 다시 보내주기를 바란다
 *
 * rawBody 를 문자열로 받는 이유: 서명은 파싱된 JSON 이 아니라 원문에 걸려 있다.
 * 라우트에서 request.json() 을 먼저 부르면 검증이 반드시 실패한다.
 *
 * 이벤트 ID 를 기억해 중복을 거르지 않는다 — 두 갈래 모두 한 번만 일어나는 상태 전이
 * (pending → paid, refund_failed_at IS NULL → 시각)에 걸려 있어 같은 이벤트가 다시 와도 결과가 같다.
 */
export async function handlePaddleWebhook(
  rawBody: string,
  signature: string | null,
  d: PaddleWebhookDeps,
): Promise<PaddleWebhookResult> {
  // 파싱보다 먼저 검증한다 — 위조된 본문을 해석할 이유가 없다.
  if (!d.verify(rawBody, signature)) {
    console.error("[paddle webhook] 서명 검증 실패");
    return { status: 400, body: { ok: false, reason: "invalid_signature" } };
  }

  let parsed;
  try {
    parsed = eventSchema.safeParse(JSON.parse(rawBody));
  } catch {
    return INVALID_BODY;
  }
  if (!parsed.success) return INVALID_BODY;
  const { event_type: type, data } = parsed.data;

  if (PAID_EVENTS.includes(type)) {
    const txn = transactionSchema.safeParse(data);
    if (!txn.success) return INVALID_BODY;
    return confirmPaid(txn.data.id, d);
  }

  if (ADJUSTMENT_EVENTS.includes(type)) {
    // 환불 거절만 본다. 접수(pending_approval)와 승인(approved)은 우리 쪽에서 이미 끝난
    // 일이고, 차지백 같은 다른 조정은 Paddle 이 판매자로서 처리한다.
    if (data.action !== "refund" || data.status !== "rejected") return OK;
    const adj = adjustmentSchema.safeParse(data);
    if (!adj.success) return INVALID_BODY;
    try {
      await d.refundRejected(adj.data.transaction_id, adj.data.id);
      return OK;
    } catch (e) {
      // 운영자에게 알리지 못했다. 다시 받아야 한다.
      console.error("[paddle webhook] 환불 거절 처리 중 예외", adj.data.transaction_id, e);
      return { status: 500, body: { ok: false, reason: "refund_rejected_error" } };
    }
  }

  // 같은 URL 로 다른 이벤트도 온다(알림 설정에 따라). 조용히 200 으로 받는다.
  return OK;
}

async function confirmPaid(paymentId: string, d: PaddleWebhookDeps): Promise<PaddleWebhookResult> {
  try {
    const result = await d.confirm(paymentId);
    if (result.ok) return OK;
    // not_paid 는 정상 경로에서도 나온다(캡처가 늦는 수단). not_found 는 우리가 만들지 않은
    // 거래다 — 같은 Paddle 계정을 다른 용도로도 쓰면 온다. 진짜 이상 신호는 금액·통화 불일치다.
    if (result.kind === "not_paid" || result.kind === "not_found") {
      console.warn(`[paddle webhook] 확정하지 않음 paymentId=${paymentId} kind=${result.kind}`);
    } else {
      console.error(`[paddle webhook] 확정 실패 paymentId=${paymentId} kind=${result.kind}`);
    }
    return { status: 200, body: { ok: false, reason: result.kind } };
  } catch (e) {
    // 조회 장애·DB 장애. 다시 보내달라는 뜻으로 5xx 를 준다.
    console.error("[paddle webhook] 확정 중 예외", e);
    return { status: 500, body: { ok: false, reason: "confirm_error" } };
  }
}
