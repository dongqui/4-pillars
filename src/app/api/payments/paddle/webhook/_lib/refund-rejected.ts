import { t as common } from "@/i18n/messages/common";
import type { RejectedRefund } from "@/lib/payments/refund-store";
import { purchaseLabel } from "@/lib/support/label";
import { NO_NAME, composeSupportMail } from "@/lib/support/mail";
import type { Mailer } from "@/lib/support/mailer";
import type { NewSupportTicket } from "@/lib/support/store";
import type { RefundReason } from "@/lib/support/types";

/** 시스템이 올린 환불 티켓의 사유. REFUND_REASONS 의 값이어야 타입과 화면이 받는다. */
const SYSTEM_REASON: RefundReason = "기타";

export interface RefundRejectedDeps {
  now: Date;
  /** 실패 시각을 찍고 그 행을 돌려준다. 이미 찍혔거나 대상이 아니면 null (refund-store.ts). */
  markRejected(paymentId: string): Promise<RejectedRefund | null>;
  getUser(userId: string): Promise<{ displayName: string | null; email: string | null } | null>;
  insertTicket(t: NewSupportTicket): Promise<{ id: string; createdAt: string } | null>;
  mailer: Mailer | null;
  /** 응답 뒤로 미룰 일(next/server 의 after). Paddle 은 웹훅 응답을 5초 안에 기다린다. */
  defer(task: () => Promise<void>): void;
}

/**
 * 접수했던 환불을 Paddle 이 거절했다. 운영자에게 알린다 — 열린 티켓 한 장과 메일 한 통.
 *
 * 사용자 쪽에서는 이미 환불이 끝난 것으로 보인다(이용권이 빠졌고 "접수했어요" 를 봤다).
 * 그런데 돈은 돌아가지 않는다. 자동으로 이용권을 되돌리지 않는 이유는 포트원 취소 실패와 같다:
 * 왜 거절됐는지(차지백 진행 중·환불 한도 등)에 따라 할 일이 달라 사람이 봐야 한다.
 *
 * 처음 한 번만 일한다. markRejected 가 `refund_failed_at IS NULL` 로 걸러 주므로, 같은 웹훅이
 * 다시 와도 여기서 false 로 끝난다 — 티켓도 메일도 다시 만들지 않는다.
 *
 * markRejected 가 던지면 그대로 올린다(웹훅이 500 으로 답해 Paddle 이 다시 보낸다). 그 뒤의
 * 티켓 저장 실패는 삼키고 메일까지 간다 — 시각은 이미 찍혀서 재시도가 와도 알릴 기회가 없다.
 */
export async function handleRefundRejected(
  transactionId: string,
  adjustmentId: string,
  d: RefundRejectedDeps,
): Promise<boolean> {
  const r = await d.markRejected(transactionId);
  if (r === null) return false;

  const user = await d.getUser(r.userId).catch((e: unknown) => {
    console.error("[refund rejected] 사용자 조회 실패", r.purchaseId, e);
    return null;
  });

  // 통화를 모르는 행은 라벨을 만들지 않는다 — 단위 없는 금액을 적느니 비워 둔다.
  const targetLabel = r.currency ? purchaseLabel(r.tickets, r.amount, r.currency) : null;
  const amountLabel = r.currency ? common("ko").price(r.refundAmount, r.currency) : null;

  const ticket: NewSupportTicket = {
    userId: r.userId,
    kind: "refund",
    targetKind: null,
    targetRef: null,
    targetLabel,
    purchaseId: r.purchaseId,
    // 사용자가 고른 사유가 아니라 시스템이 올린 티켓이다. 그래도 비울 수 없다 — support_tickets 는
    // kind='refund' 면 refund_reason 이 NOT NULL 이어야 한다(0050 의 CHECK). 비우면 INSERT 가 던진다.
    refundReason: SYSTEM_REASON,
    body: "",
    replyEmail: user?.email ?? null,
    status: "open",
    adminNote: `Paddle 환불 거절(${adjustmentId}) — 대시보드에서 사유 확인 후 수동 환불하거나 이용권을 되돌릴 것`,
  };
  let saved: { id: string; createdAt: string } | null = null;
  try {
    saved = await d.insertTicket(ticket);
    if (!saved) console.warn("[refund rejected] 티켓이 저장되지 않았다(열린 환불 요청과 충돌)", r.purchaseId);
  } catch (e) {
    console.error("[refund rejected] 티켓 저장 실패", r.purchaseId, transactionId, adjustmentId, e);
  }

  const mailer = d.mailer;
  if (!mailer) {
    console.warn("[refund rejected] 메일 설정이 비어 있어 알림을 건너뜁니다", r.purchaseId);
    return true;
  }
  const mail = composeSupportMail({
    ticketId: saved?.id ?? "-",
    createdAt: saved?.createdAt ?? d.now.toISOString(),
    kind: "refund",
    userId: r.userId,
    userName: user?.displayName ?? NO_NAME,
    email: user?.email ?? null,
    targetLabel,
    paymentId: transactionId,
    refundReason: null,
    refundAmountLabel: amountLabel,
    refundFailed: true,
    provider: "paddle",
    body: `Paddle 이 환불을 거절했습니다. 조정 ID: ${adjustmentId}`,
  });
  d.defer(async () => {
    try {
      await mailer.send(mail);
    } catch (e) {
      console.error("[refund rejected] 알림 메일 실패", r.purchaseId, e);
    }
  });
  return true;
}
