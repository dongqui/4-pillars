import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { deleteMapPerson, getMapByShareId } from "@/lib/maps/store";
import { isMapEnabled } from "@/lib/maps/enabled";
import { isSequentialId } from "@/lib/profiles/param";
import { handleDeletePerson } from "../../../_lib/handler";

export async function DELETE(
  request: Request,
  ctx: { params: Promise<{ share: string; id: string }> },
): Promise<NextResponse> {
  const locale = localeFromHeaders(request.headers);
  const { share, id } = await ctx.params;
  if (!isMapEnabled()) return apiError(locale, "mapNotFound", 404);

  // ::bigint 캐스팅에서 DB 에러가 나지 않도록 형식을 먼저 본다. 자릿수만 세는
  // 정규식은 bigint 상한을 넘는 값(예: 9999...9999, 20자리)을 못 거르므로
  // profiles/param.ts 의 isSequentialId 를 그대로 쓴다 — 규칙을 두 번 손으로
  // 베끼면 한쪽만 고쳐질 때 이 클래스의 버그가 되돌아온다.
  if (!isSequentialId(id)) {
    return apiError(locale, "invalidRequest", 400);
  }

  const session = await getSession();

  try {
    const result = await handleDeletePerson({
      findMap: () => getMapByShareId(share),
      userId: session?.userId ?? null,
      personId: id,
      remove: deleteMapPerson,
    });
    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[DELETE /api/maps/[share]/people/[id]]", e);
    return apiError(locale, "serverError", 500);
  }
}
