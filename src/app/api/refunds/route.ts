import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse, after } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getUser } from "@/lib/auth/users";
import { getApiSecret } from "@/lib/payments/config";
import type { Provider } from "@/lib/payments/market";
import { refundTransaction } from "@/lib/payments/paddle";
import { paddleReady } from "@/lib/payments/paddle-config";
import { cancelPayment } from "@/lib/payments/portone";
import { executeRefund, findRefundCandidate, markRefundFailed } from "@/lib/payments/refund-store";
import { createSupportMailer } from "@/lib/support/mailer";
import { checkSupportLimit } from "@/lib/support/rate-limit";
import { insertSupportTicket } from "@/lib/support/store";
import { handleRefund } from "./_lib/handler";

/**
 * 그 결제의 제공자에게 환불을 걸 수 있는가. switch + never 라 제공자를 추가하면 여기서 깨진다.
 *
 * Paddle 은 paddleReady(다섯 env 전부)를 본다 — 환불 거절이 웹훅으로 오므로, 웹훅 시크릿 없이
 * 환불을 걸면 거절을 영영 모른다.
 */
function configured(provider: Provider): boolean {
  switch (provider) {
    case "portone":
      return getApiSecret() !== null;
    case "paddle":
      return paddleReady();
    default: {
      const exhaustive: never = provider;
      return exhaustive;
    }
  }
}

/** 돈을 돌려 달라고 한다. 포트원은 취소, Paddle 은 환불 조정(접수)이다. */
function cancel(
  provider: Provider,
  paymentId: string,
  o: { reason: string; amount?: number },
): Promise<void> {
  switch (provider) {
    case "portone":
      return cancelPayment(paymentId, o);
    case "paddle":
      // Paddle 은 거래 ID 가 곧 우리 주문 ID 다.
      return refundTransaction(paymentId, o);
    default: {
      const exhaustive: never = provider;
      return exhaustive;
    }
  }
}

/**
 * 이용권 부분 환불. 지원 모달의 "환불 요청" 이 여기로 온다 — 접수가 아니라 실행이다.
 * 그 결제의 제공자 키가 없으면 핸들러가 차감하기 전에 503 으로 막는다 — 결제창을 열 수 없는 환경과 같은 판단.
 */
export async function POST(request: Request) {
  const locale = localeFromHeaders(request.headers);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return apiError(locale, "invalidJson", 400);
  }

  const session = await getSession();

  try {
    const result = await handleRefund(raw, {
      userId: session?.userId ?? null,
      now: new Date(),
      configured,
      checkLimit: checkSupportLimit,
      getUser,
      findCandidate: findRefundCandidate,
      execute: executeRefund,
      cancel,
      markFailed: markRefundFailed,
      insertTicket: insertSupportTicket,
      mailer: createSupportMailer(),
      defer: after,
    });
    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[POST /api/refunds]", e);
    return apiError(locale, "serverError", 500);
  }
}
