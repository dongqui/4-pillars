import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth/session";
import { createProfile } from "@/lib/profiles/store";
import { setPrimaryProfileIfUnset } from "@/lib/auth/users";
import {
  DRAFT_COOKIE,
  deleteDraft,
  draftCookieOptions,
  generateDraftToken,
  putDraft,
} from "@/lib/drafts/store";
import { handleCreateProfile } from "./_lib/handler";

// 반환 타입이 NextResponse 인 이유: Response 로 좁히면 쿠키를 굽지도, 테스트에서
// res.cookies 로 확인하지도 못한다.
export async function POST(request: NextRequest): Promise<NextResponse> {
  const locale = localeFromHeaders(request.headers);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return apiError(locale, "invalidJson", 400);
  }

  const session = await getSession();

  try {
    const result = await handleCreateProfile(raw, {
      userId: session?.userId ?? null,
      create: createProfile,
      saveDraft: putDraft,
      newToken: generateDraftToken,
      existingToken: request.cookies.get(DRAFT_COOKIE)?.value ?? null,
      dropDraft: deleteDraft,
      setPrimaryIfUnset: setPrimaryProfileIfUnset,
    });

    const res = NextResponse.json(localizeBody(locale, result.body), { status: result.status });
    // 핸들러는 쿠키를 모른다 — 토큰만 받아 여기서 굽거나 지운다.
    if (result.draftToken) {
      res.cookies.set(DRAFT_COOKIE, result.draftToken, draftCookieOptions());
    }
    if (result.clearDraftCookie) {
      res.cookies.delete(DRAFT_COOKIE);
    }
    return res;
  } catch (e) {
    console.error("[POST /api/profiles]", e);
    return apiError(locale, "serverError", 500);
  }
}
