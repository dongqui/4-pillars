import { NextResponse, after } from "next/server";
import { getUser } from "@/lib/auth/users";
import { confirmPayment } from "@/lib/payments/confirm";
import { confirmDeps } from "@/lib/payments/deps";
import { getPaddleWebhookSecret } from "@/lib/payments/paddle-config";
import { verifyPaddleSignature } from "@/lib/payments/paddle-signature";
import { markRefundRejected } from "@/lib/payments/refund-store";
import { createSupportMailer } from "@/lib/support/mailer";
import { insertSupportTicket } from "@/lib/support/store";
import { handlePaddleWebhook } from "./_lib/handler";
import { handleRefundRejected } from "./_lib/refund-rejected";

/**
 * Paddle 알림(웹훅)이 닿는 자리. 대시보드의 알림 대상에
 * `<APP_ORIGIN>/api/payments/paddle/webhook` 으로 등록한다.
 *
 * 포트원 웹훅(/api/payments/webhook)과 경로를 나눈 이유: 서명 방식도 본문 모양도 다르다.
 * 한 경로에서 "누가 보냈는지" 를 본문으로 추측하게 만들지 않는다.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const secret = getPaddleWebhookSecret();
  // 시크릿 없이 200 을 주면 검증 없이 받아들이는 것과 같다. 아예 닫는다.
  if (!secret) {
    return NextResponse.json({ ok: false, reason: "not_configured" }, { status: 503 });
  }

  // ⚠️ json() 이 아니라 text() 다. 서명은 원문 문자열에 걸려 있다.
  const rawBody = await request.text();
  const now = new Date();

  const result = await handlePaddleWebhook(rawBody, request.headers.get("paddle-signature"), {
    verify: (body, header) => verifyPaddleSignature({ rawBody: body, header, secret, now }),
    confirm: (paymentId) => confirmPayment(paymentId, confirmDeps),
    refundRejected: (transactionId, adjustmentId) =>
      handleRefundRejected(transactionId, adjustmentId, {
        now,
        markRejected: markRefundRejected,
        getUser,
        insertTicket: insertSupportTicket,
        mailer: createSupportMailer(),
        defer: after,
      }),
  });

  return NextResponse.json(result.body, { status: result.status });
}
