import type { BirthInput } from "@/lib/saju-core";
import type { ProfileRow } from "./store";

/**
 * toBirthInput 이 실제로 읽는 필드만 묶는다. ReportSubject(익명 드래프트 포함)와
 * ProfileRow(궁합 상대 포함) 양쪽 다 이 부분집합을 가지므로 둘 다 그대로 넘길 수 있다.
 */
export type BirthInputSource = Pick<
  ProfileRow,
  "gender" | "calendar" | "isLeapMonth" | "birth" | "time" | "birthPlace" | "trueSolar"
>;

/**
 * 저장된 프로필을 사주 계산 입력으로 되돌린다. 리포트·궁합·흐름·상담이 전부 이 길을 지난다.
 *
 * 출생지는 행이 든 타임존·경도를 그대로 넘긴다 — 지역 목록을 다시 보지 않는다.
 * - "그 외" 국가(경도 null): 타임존만 넘기고 보정을 끈다. 시계 시각이 그대로 시주다.
 * - null(P2 이전에 건너뛴 행): 아무것도 안 넘긴다. 엔진이 지금처럼 Asia/Seoul·서울(127)로 센다.
 */
export function toBirthInput(profile: BirthInputSource): BirthInput {
  const { birth, time, birthPlace } = profile;

  return {
    year: birth.year,
    month: birth.month,
    day: birth.day,
    hour: time?.hour,
    minute: time?.minute,
    calendar: profile.calendar,
    isLeapMonth: profile.calendar === "lunar" ? profile.isLeapMonth : undefined,
    gender: profile.gender,
    timeZone: birthPlace?.timeZone,
    longitude: birthPlace?.longitude ?? undefined,
    applyTimeCorrection: profile.trueSolar && !(birthPlace && birthPlace.longitude === null),
  };
}
