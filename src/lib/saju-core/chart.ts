// 원국(사주팔자) — manseryeok 결과를 천간/지지 분리 구조로 변환

import {
  calculateSaju,
  lunarToSolar,
  type SajuResult,
} from "@fullstackfamily/manseryeok";
import { isStem, type Stem } from "./data/stems";
import { isBranch, type Branch } from "./data/branches";
import { zonedToUtc } from "./time-zone";

export type Gender = "male" | "female";

export interface BirthInput {
  /** 연 (calendar='lunar'이면 음력 연으로 해석) */
  year: number;
  /** 월 (1~12) */
  month: number;
  /** 일 (1~31) */
  day: number;
  /** 시 (0~23). 미입력 시 시주 없음 */
  hour?: number;
  /** 분 (0~59, 기본 0) */
  minute?: number;
  /** 입력 달력 (기본 solar) */
  calendar?: "solar" | "lunar";
  /** 음력 윤달 여부 */
  isLeapMonth?: boolean;
  gender: Gender;
  /**
   * hour/minute 가 어느 시계인지 — IANA 타임존. 없으면 Asia/Seoul(기존 호출자).
   * 서머타임·UTC+8:30 같은 역사적 규칙은 IANA 데이터를 따른다.
   */
  timeZone?: string;
  /** 출생지 경도 (기본 127, 서울 근사). 시주 보정에만 쓴다 */
  longitude?: number;
  /** 진태양시 보정 적용 (기본 true). 끄면 시계 시각이 그대로 시주다 */
  applyTimeCorrection?: boolean;
}

export interface Pillar {
  /** 한글 간지 (예: "경오") */
  korean: string;
  /** 한자 간지 (예: "庚午") */
  hanja: string;
  /** 천간 */
  stem: Stem;
  /** 지지 */
  branch: Branch;
}

export interface Chart {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  /** 시주 — 출생 시간 미입력 시 null */
  hour: Pillar | null;
  /** 일간(아신) */
  dayMaster: Stem;
  /** 성별 (대운 방향 결정에 사용) */
  gender: Gender;
  /**
   * KST 시계 날짜·시각. 대운(luck.ts)이 이 값을 KST 시계 JD 로 절기와 비교한다.
   * 해외 출생은 입력 날짜와 다를 수 있다(뉴욕 10:00 EST = 다음 날 00:00 KST).
   * 시간 미입력이면 입력 양력 날짜 그대로, hour 는 null.
   */
  solar: { year: number; month: number; day: number; hour: number | null; minute: number };
  /** 원본 라이브러리 결과 */
  raw: SajuResult;
}

function parsePillar(korean: string, hanja: string): Pillar {
  const chars = Array.from(korean);
  const [stem, branch] = chars;
  if (!isStem(stem) || !isBranch(branch)) {
    throw new Error(`알 수 없는 간지: ${korean}`);
  }
  return { korean, hanja, stem, branch };
}

/**
 * 성별을 뺀 출생 정보. 간지는 성별과 무관하게 정해진다 — 성별은 대운 방향에만 쓰인다.
 * 라이트 퍼널처럼 성별을 묻지 않는 입구가 가짜 성별을 지어내지 않게 하려고 따로 둔다.
 */
export type PillarsInput = Omit<BirthInput, "gender">;

/** 성별 없이 세운 원국. 대운이 필요 없는 화면(캐릭터 카드)이 쓴다. */
export type Pillars = Omit<Chart, "gender">;

/** 출생 정보로 원국을 계산한다. */
export function buildChart(input: BirthInput): Chart {
  return { ...buildPillars(input), gender: input.gender };
}

/** 성별 없이 원국의 간지만 세운다. */
export function buildPillars(input: PillarsInput): Pillars {
  let { year, month, day } = input;
  if (input.calendar === "lunar") {
    const solar = lunarToSolar(year, month, day, input.isLeapMonth ?? false).solar;
    year = solar.year;
    month = solar.month;
    day = solar.day;
  }

  if (input.hour === undefined) {
    // 시간이 없으면 타임존도 뜻이 없다 — 년·월·일주는 입력(시계) 날짜로 센다.
    const raw = calculateSaju(year, month, day);
    return assemble(raw, null, { year, month, day, hour: null, minute: 0 });
  }

  // 년·월·일주는 **시계 날짜**(사용자가 입력한 그 날짜), 시주만 진태양시.
  //
  // 만세력의 경도 보정은 KST 시계 전제라 60분 넘는 보정(뉴욕 ≈ 14시간)에서 깨진다.
  // 그래서 보정은 여기서 하고 만세력에는 보정을 끈 채 시각만 넘긴다. 한국(경도 < 135)
  // 입력은 만세력 보정 `시계 − round((135 − 경도) × 4)분` 과 분 단위까지 같다. 동경 135°
  // 동쪽(일본 대부분)은 만세력이 분 ≥ 60 을 시로 안 올리던 버그가 여기서 교정된다.
  const minute = input.minute ?? 0;
  const instant = zonedToUtc({ year, month, day, hour: input.hour, minute }, input.timeZone ?? "Asia/Seoul");
  const kst = new Date(instant.getTime() + 9 * 3600_000);

  // 보정 기본값: 타임존은 줬는데 경도가 없으면 끈다 — 서울 자오선(127)으로 보정하면
  // 뉴욕이 14시간 틀린다. 둘 다 없는 입력(P2 이전 행·옛 호출자)은 지금처럼 서울로 센다.
  const correct =
    input.applyTimeCorrection ?? (input.longitude !== undefined || input.timeZone === undefined);
  let hourTime = { hour: input.hour, minute };
  if (correct) {
    const correction = Math.round((135 - (input.longitude ?? 127)) * 4);
    const lmt = new Date(kst.getTime() - correction * 60_000);
    hourTime = { hour: lmt.getUTCHours(), minute: lmt.getUTCMinutes() };
  }

  const raw = calculateSaju(year, month, day, hourTime.hour, hourTime.minute, {
    applyTimeCorrection: false,
  });
  const hour =
    raw.hourPillar && raw.hourPillarHanja ? parsePillar(raw.hourPillar, raw.hourPillarHanja) : null;

  return assemble(raw, hour, {
    year: kst.getUTCFullYear(),
    month: kst.getUTCMonth() + 1,
    day: kst.getUTCDate(),
    hour: kst.getUTCHours(),
    minute: kst.getUTCMinutes(),
  });
}

function assemble(raw: SajuResult, hour: Pillar | null, solar: Pillars["solar"]): Pillars {
  const dayPillar = parsePillar(raw.dayPillar, raw.dayPillarHanja);
  return {
    year: parsePillar(raw.yearPillar, raw.yearPillarHanja),
    month: parsePillar(raw.monthPillar, raw.monthPillarHanja),
    day: dayPillar,
    hour,
    dayMaster: dayPillar.stem,
    solar,
    raw,
  };
}
