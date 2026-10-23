import { handleSaju } from "./_lib/handler";
import { createGenerator } from "./_lib/generator";
import { getCached, putCached } from "./_lib/store";
import { FREE_SECTION_KEYS } from "./_lib/sections";
import type { InterpretationGenerator } from "./_lib/types";
import type { Locale } from "@/i18n/locales";
import { localeFromHeaders } from "@/i18n/server";
import { apiError, localizeBody } from "@/app/api/_lib/respond";

/**
 * 캐시 미스면 섹션마다 LLM 을 병렬로 부른다 — 무료 4섹션 기준 10초 안팎이라
 * 기본 타임아웃에 걸리면 요청이 통째로 죽는다. 유료 섹션까지 열면 이 값을 다시 본다.
 */
export const maxDuration = 60;

// 첫 요청에서 만든다. 모듈 로드 시점에 만들면 키가 없는 빌드 환경에서 빌드가 깨진다.
// 언어마다 모델이 다를 수 있어 언어별로 하나씩 둔다.
const cached: Partial<Record<Locale, InterpretationGenerator>> = {};
const generator = (locale: Locale): InterpretationGenerator =>
  (cached[locale] ??= createGenerator(process.env, locale));

export async function POST(request: Request): Promise<Response> {
  const locale = localeFromHeaders(request.headers);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return apiError(locale, "invalidJson", 400);
  }

  try {
    const result = await handleSaju(
      raw,
      {
        generator: generator(locale),
        getCached,
        putCached,
        // 결제 연동 전까지는 무료 범위만. 유료 키를 언제 넓힐지는 별도 작업이다.
        sectionKeys: FREE_SECTION_KEYS,
      },
      locale,
    );
    return Response.json(localizeBody(locale, result.body), { status: result.status });
  } catch (e) {
    console.error("[POST /api/saju]", e);
    return apiError(locale, "serverError", 500);
  }
}
