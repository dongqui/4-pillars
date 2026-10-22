import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { listPurchaseOptions, listServiceOptions } from "@/lib/support/store";
import { getBalance } from "@/lib/tickets/wallet";
import { handleSupportOptions } from "../_lib/handler";

export async function GET(request: Request) {
  const locale = localeFromHeaders(request.headers);
  const kind = new URL(request.url).searchParams.get("kind");
  const session = await getSession();

  try {
    const result = await handleSupportOptions(kind, {
      userId: session?.userId ?? null,
      listServiceOptions,
      listPurchaseOptions,
      getBalance,
    });
    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[GET /api/support/options]", e);
    return apiError(locale, "serverError", 500);
  }
}
