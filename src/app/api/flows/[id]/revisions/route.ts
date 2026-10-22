import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import {
  findLatestRevision,
  findPendingRevision,
  getActiveRevision,
  upsertPendingRevision,
} from "@/lib/flows/revisions";
import { getFlow } from "@/lib/flows/store";
import { handleRetryRevision } from "./_lib/handler";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const locale = localeFromHeaders(request.headers);
  const session = await getSession();
  if (!session) return apiError(locale, "unauthenticated", 401);

  const { id } = await params;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return apiError(locale, "invalidJson", 400);
  }

  try {
    const result = await handleRetryRevision(
      { userId: session.userId, flowId: id, raw },
      {
        getFlow,
        getActiveRevision,
        findPendingRevision,
        findLatestRevision,
        upsertPendingRevision,
        randomUUID: () => randomUUID(),
      },
    );
    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[POST /api/flows/:id/revisions]", e);
    return apiError(locale, "serverError", 500);
  }
}
