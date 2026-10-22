import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getUser } from "@/lib/auth/users";
import { getAppOrigin, getChannel, getStoreId } from "@/lib/payments/config";
import { newPaymentId } from "@/lib/payments/order-id";
import { CHECKOUT_NEXT_COOKIE, CHECKOUT_NEXT_MAX_AGE } from "@/lib/payments/order";
import { createPendingPurchase } from "@/lib/payments/store";
import { handleCreateOrder } from "./_lib/handler";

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
    console.error("[POST /api/payments/orders]", e);
    return apiError(locale, "serverError", 500);
  }
}
