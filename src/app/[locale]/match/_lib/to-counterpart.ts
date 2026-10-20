import type { CreateProfileBody } from "@/lib/profiles/input";
import { DEFAULT_REGION_ID, isRegionCountry } from "@/lib/regions";

/**
 * "새로 입력" 폼이 타이핑 중에 들고 있는 상태. 다 채우기 전까지는 문자열이라
 * 파싱 전 형태를 그대로 둔다 — 매 입력마다 완결된 CreateProfileBody 를 요구하면
 * 첫 글자를 치는 순간부터 오류로 보이게 된다.
 */
export interface Draft {
  name: string;
  gender: "male" | "female";
  calendar: "solar" | "lunar";
  isLeapMonth: boolean;
  y: string;
  m: string;
  d: string;
  timeKnown: boolean;
  h: string;
  min: string;
  /**
   * 태어난 나라(ISO alpha-2). 지역 목록이 있는 나라는 지역까지 묻지 않고 대표 지역으로
   * 저장한다 — 한 화면 폼에 47개 목록까지 붙이면 너무 길다. 지역이 중요하면 퍼널에서 입력한다.
   * 폼을 여는 쪽이 로케일로 기본값을 넣는다(emptyDraft 는 KR).
   */
  country: string;
  /** 지역 목록이 없는 나라일 때 쓴다. 국가를 바꿀 때 그 나라의 기본 타임존으로 맞춘다. */
  timeZone: string;
  /**
   * "이 프로필 저장하기" 체크박스.
   *
   * CreateProfileBody 에는 실리지 않는다 — 저장 여부는 **행의 값이 아니라 kind** 이고,
   * kind 는 서버가 정한다. 이 값은 요청 본문의 형제 필드(saved / saveCounterpart)로
   * 따로 나가 서버에서 'saved' 와 'temp' 를 가른다.
   *
   * 기본값을 여기서 정하지 않고 폼을 여는 쪽이 넣는다 — "나" 는 켠 채로, "상대" 는
   * 끈 채로 시작하는 것이 시안이고, 그 차이를 emptyDraft 하나에 담을 수 없다.
   */
  saved: boolean;
}

export const emptyDraft: Draft = {
  name: "",
  gender: "male",
  calendar: "solar",
  isLeapMonth: false,
  y: "",
  m: "",
  d: "",
  timeKnown: true,
  h: "",
  min: "",
  country: "KR",
  timeZone: "UTC",
  saved: true,
};

/** 숫자 입력칸 공용 필터 — 붙여넣기로 들어온 비숫자를 지우고 자릿수를 자른다. */
export function digitsOnly(raw: string, maxLen: number): string {
  return raw.replace(/\D/g, "").slice(0, maxLen);
}

function daysInMonth(y: number, m: number): number {
  return new Date(y, m, 0).getDate();
}

/** 생년월일 세 칸. 덜 찼거나 범위를 벗어나면 null. */
function parseBirth(
  draft: Draft,
  currentYear: number,
): { year: number; month: number; day: number } | null {
  if (draft.y.length < 4 || !draft.m || !draft.d) return null;
  const yy = parseInt(draft.y, 10);
  const mm = parseInt(draft.m, 10);
  const dd = parseInt(draft.d, 10);
  if (Number.isNaN(yy) || Number.isNaN(mm) || Number.isNaN(dd)) return null;
  if (yy < 1900 || yy > currentYear) return null;
  if (mm < 1 || mm > 12 || dd < 1 || dd > daysInMonth(yy, mm)) return null;
  return { year: yy, month: mm, day: dd };
}

/** 시·분 두 칸. timeKnown 일 때만 의미가 있다. */
function parseTime(draft: Draft): { hour: number; minute: number } | null {
  if (!draft.h || !draft.min) return null;
  const hh = parseInt(draft.h, 10);
  const mn = parseInt(draft.min, 10);
  if (Number.isNaN(hh) || hh < 0 || hh > 23) return null;
  if (Number.isNaN(mn) || mn < 0 || mn > 59) return null;
  return { hour: hh, minute: mn };
}

/** 화면이 안내를 붙일 칸 묶음 — 입력칸 하나가 아니라 사용자가 보는 한 줄 단위다. */
export type DraftField = "name" | "birth" | "time";

/**
 * 아직 덜 찬 칸. toCounterpart 가 null 인 **이유**를 화면이 말할 수 있게 있다 —
 * 이유를 모르면 사용자는 제출 버튼이 왜 안 눌리는지 알 방법이 없다.
 *
 * 판정 규칙을 여기서 다시 쓰지 않고 toCounterpart 와 같은 parse 함수를 쓴다.
 * 두 벌로 두면 "폼은 다 됐다고 하는데 제출은 막힌 상태" 가 반드시 생긴다.
 */
export function draftIssues(
  draft: Draft,
  currentYear: number = new Date().getFullYear(),
): DraftField[] {
  const issues: DraftField[] = [];
  if (!draft.name.trim()) issues.push("name");
  if (!parseBirth(draft, currentYear)) issues.push("birth");
  if (draft.timeKnown && !parseTime(draft)) issues.push("time");
  return issues;
}

/**
 * 입력이 완전하지 않거나 범위를 벗어나면 null — NewPersonForm 은 이 값을 그대로
 * 부모에 올리고, CounterpartPicker 는 null 인 동안 제출을 막는다.
 *
 * currentYear 를 주입받는 이유: 시스템 시계에 테스트가 매이지 않게 하기 위해서다
 * (src/lib/profiles/store.ts 가 client 를 주입받는 것과 같은 판단).
 */
export function toCounterpart(
  draft: Draft,
  currentYear: number = new Date().getFullYear(),
): CreateProfileBody | null {
  const name = draft.name.trim();
  if (!name) return null;

  const birth = parseBirth(draft, currentYear);
  if (birth === null) return null;

  let time: { hour: number; minute: number } | null = null;
  if (draft.timeKnown) {
    time = parseTime(draft);
    if (time === null) return null;
  }

  return {
    name,
    gender: draft.gender,
    calendar: draft.calendar,
    isLeapMonth: draft.calendar === "lunar" && draft.isLeapMonth,
    birth,
    timeKnown: draft.timeKnown,
    time,
    // 나라만 묻는다 — 시간을 알면 나라의 대표 지역(지역 목록이 없으면 타임존), 모르면 null.
    birthPlace: !draft.timeKnown
      ? null
      : isRegionCountry(draft.country)
        ? { country: draft.country, regionId: DEFAULT_REGION_ID[draft.country] }
        : { country: draft.country, timeZone: draft.timeZone },
    // 진태양시 보정도 묻지 않는다 — 퍼널도 별도 스텝 없이 항상 true 다.
    trueSolar: true,
  };
}
