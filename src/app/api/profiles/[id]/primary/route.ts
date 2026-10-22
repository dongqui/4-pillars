import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { setPrimaryProfile } from "@/lib/auth/users";
import { handleSetPrimary } from "./_lib/handler";

// 본문이 없는 요청이라 형제 DELETE 라우트처럼 body-parse 단계를 두지 않는다.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const locale = localeFromHeaders(request.headers);
  const { id } = await params;
  const session = await getSession();

  try {
    const result = await handleSetPrimary(id, {
      userId: session?.userId ?? null,
      setPrimary: setPrimaryProfile,
    });

    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[POST /api/profiles/:id/primary]", e);
    return apiError(locale, "serverError", 500);
  }
}
