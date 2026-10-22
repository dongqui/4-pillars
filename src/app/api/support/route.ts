import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse, after } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getUser } from "@/lib/auth/users";
import { createSupportMailer } from "@/lib/support/mailer";
import { checkSupportLimit } from "@/lib/support/rate-limit";
import { insertSupportTicket, listServiceOptions } from "@/lib/support/store";
import { handleCreateSupportTicket } from "./_lib/handler";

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
    const result = await handleCreateSupportTicket(raw, {
      userId: session?.userId ?? null,
      checkLimit: checkSupportLimit,
      getUser,
      listServiceOptions,
      insertTicket: insertSupportTicket,
      mailer: createSupportMailer(),
      defer: after,
    });
    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[POST /api/support]", e);
    return apiError(locale, "serverError", 500);
  }
}
