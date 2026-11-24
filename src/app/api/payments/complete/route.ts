import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { confirmPayment } from "@/lib/payments/confirm";
import { confirmDeps } from "@/lib/payments/deps";
import { PaddleNotConfiguredError } from "@/lib/payments/paddle";
import { PortOneNotConfiguredError } from "@/lib/payments/portone";
import { findOrderByPaymentId } from "@/lib/payments/store";
import { handleComplete } from "./_lib/handler";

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
    const result = await handleComplete(raw, {
      userId: session?.userId ?? null,
      findOrder: (paymentId) => findOrderByPaymentId(paymentId),
      confirm: (paymentId) => confirmPayment(paymentId, confirmDeps),
    });
    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    // 키 미설정은 장애가 아니라 준비 안 됨이다. 500 으로 흘리면 원인이 로그에 묻힌다.
    if (e instanceof PortOneNotConfiguredError || e instanceof PaddleNotConfiguredError) {
      return apiError(locale, "paymentPreparing", 503);
    }
    console.error("[POST /api/payments/complete]", e);
    return apiError(locale, "serverError", 500);
  }
}
