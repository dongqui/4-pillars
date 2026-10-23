import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canCreateMatch } from "@/lib/matches/access";
import { findOrCreateMatch } from "@/lib/matches/store";
import { createProfile, getProfile } from "@/lib/profiles/store";
import { handleCreateMatch } from "./_lib/handler";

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
    const result = await handleCreateMatch(raw, {
      userId: session?.userId ?? null,
      locale,
      checkAccess: canCreateMatch,
      getProfile,
      createProfile,
      findOrCreate: findOrCreateMatch,
    });

    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[POST /api/matches]", e);
    return apiError(locale, "serverError", 500);
  }
}
