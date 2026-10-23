import { localeFromHeaders } from "@/i18n/server";
import { apiError } from "@/app/api/_lib/respond";
import { getSession } from "@/lib/auth/session";
import { defaultConsultationSubject } from "@/lib/consultations/subject";
import { getProfileById } from "@/lib/profiles/store";
import { isSequentialId } from "@/lib/profiles/param";
import { utteranceSchema } from "@/lib/consultations/input";
import { factsForProfile } from "@/lib/consultations/facts";
import { consultationDeps } from "@/lib/consultations/deps";
import {
  advanceConsultation,
  ConsultationClosedError,
  ConsultationRaceError,
} from "@/lib/consultations/service";
import { getConsultation } from "@/lib/consultations/store";

export const maxDuration = 60;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const locale = localeFromHeaders(request.headers);
  const session = await getSession();
  if (!session) return apiError(locale, "unauthenticated", 401);

  const { id } = await params;
  // URL 문자열을 그대로 ::bigint 로 캐스팅하면 DB 에러 → 500 이다. 형식뿐 아니라
  // bigint 상한도 여기서 함께 본다(isSequentialId, param.ts) — 자릿수만 세면
  // 19자리 안에서도 상한을 넘는 값을 놓쳐 getConsultation 의 ::bigint 캐스팅이 넘친다.
  if (!isSequentialId(id)) {
    return apiError(locale, "consultNotFound", 404);
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return apiError(locale, "invalidJson", 400);
  }

  const body = utteranceSchema.safeParse(raw);
  if (!body.success) {
    return apiError(locale, "questionLength", 400);
  }

  const consultation = await getConsultation(session.userId, id);
  if (!consultation) return apiError(locale, "consultNotFound", 404);

  // 지워진 프로필이어도 그 사람의 원국으로 이어간다 — 나눈 이력의 근거가
  // 중간에 다른 사람으로 바뀌면 안 된다. profile_id 가 NULL 인 옛 행(프로필이
  // 소프트 삭제 이전에 진짜 지워진 경우)만 계정의 "나" 로 물러선다.
  const profile =
    (consultation.profileId
      ? await getProfileById(session.userId, consultation.profileId)
      : null) ?? (await defaultConsultationSubject(session.userId));

  if (!profile) {
    return apiError(locale, "needSajuFirst", 409);
  }

  // 이어가는 턴의 언어는 요청이 아니라 행의 것이다 — 일본어로 연 상담은 /en 에서 이어 써도 일본어다.
  const facts = factsForProfile(profile, new Date(), consultation.locale);
  if (!facts) {
    return apiError(locale, "consultContinueInvalid", 422);
  }

  try {
    const result = await advanceConsultation(
      { userId: session.userId, id, facts, utterance: body.data.text },
      consultationDeps(),
    );
    if (!result) return apiError(locale, "consultNotFound", 404);
    return Response.json(result);
  } catch (e) {
    if (e instanceof ConsultationClosedError) {
      return apiError(locale, "consultClosed", 409);
    }
    if (e instanceof ConsultationRaceError) {
      return apiError(locale, "consultRaced", 409);
    }
    console.error("[POST /api/consultations/:id/messages]", e);
    return apiError(locale, "replyFailed", 500);
  }
}
