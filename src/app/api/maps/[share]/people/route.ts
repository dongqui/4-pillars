import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";
import { NextResponse, type NextRequest } from "next/server";
import { addMapPerson, getMapByShareId } from "@/lib/maps/store";
import { isMapEnabled } from "@/lib/maps/enabled";
import { handleAddPerson } from "../../_lib/handler";

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ share: string }> },
): Promise<NextResponse> {
  const locale = localeFromHeaders(request.headers);
  const { share } = await ctx.params;
  if (!isMapEnabled()) return apiError(locale, "mapNotFound", 404);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return apiError(locale, "invalidJson", 400);
  }

  try {
    const result = await handleAddPerson(raw, {
      findMap: () => getMapByShareId(share),
      add: addMapPerson,
    });
    return NextResponse.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[POST /api/maps/[share]/people]", e);
    return apiError(locale, "serverError", 500);
  }
}
