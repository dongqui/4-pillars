import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getUser } from "@/lib/auth/users";
import { getAppOrigin, getChannel, getStoreId } from "@/lib/payments/config";
import { newPaymentId } from "@/lib/payments/order-id";
import { PaddleNotConfiguredError, createTransaction } from "@/lib/payments/paddle";
import {
  getPaddleClientToken,
  getPaddleEnvironment,
  paddleReady,
} from "@/lib/payments/paddle-config";
import { CHECKOUT_NEXT_COOKIE, CHECKOUT_NEXT_MAX_AGE } from "@/lib/payments/order";
import { createPendingPurchase } from "@/lib/payments/store";
import { handleCreateOrder } from "./_lib/handler";

/**
 * Paddle 결제창을 여는 값. 다섯 env 가 다 있을 때만 준다 — 토큰만 있고 웹훅 시크릿이
 * 없는 반쪽 설정으로 결제창을 열면, 탭을 닫은 결제를 확정할 길이 없다.
 */
function paddleCheckout() {
  const clientToken = getPaddleClientToken();
  const environment = getPaddleEnvironment();
  if (!paddleReady() || !clientToken || !environment) return null;
  return { clientToken, environment };
}

export async function POST(request: Request): Promise<NextResponse> {
  const locale = localeFromHeaders(request.headers);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return apiError(locale, "invalidJson", 400);
  }

  const session = await getSession();

  try {
    const result = await handleCreateOrder(raw, {
      userId: session?.userId ?? null,
      getStoreId: () => getStoreId(),
      getChannel: (id) => getChannel(id),
      getAppOrigin: () => getAppOrigin(),
      newPaymentId,
      getBuyer: (userId) => getUser(userId),
      createPending: (i) => createPendingPurchase(i),
      paddle: paddleCheckout(),
      createPaddleTransaction: (a) => createTransaction(a),
      locale,
    });

    const res = NextResponse.json(localizeBody(locale, result.body), { status: result.status });
    // 복귀 경로는 응답이 아니라 쿠키로 나간다 (order.ts 의 CHECKOUT_NEXT_COOKIE 주석 참조).
    if (result.next !== undefined) {
      res.cookies.set(CHECKOUT_NEXT_COOKIE, result.next, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: CHECKOUT_NEXT_MAX_AGE,
      });
    }
    return res;
  } catch (e) {
    // 키 미설정은 장애가 아니라 준비 안 됨이다(완료 API 와 같은 판단).
    if (e instanceof PaddleNotConfiguredError) {
      return apiError(locale, "paymentPreparing", 503);
    }
    console.error("[POST /api/payments/orders]", e);
    return apiError(locale, "serverError", 500);
  }
}
