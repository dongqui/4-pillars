// IANA 타임존 → UTC 오프셋.
//
// 이 프로젝트는 화면 문자열을 toLocaleString/Intl 로 만들지 않는다(서버·브라우저 ICU 가
// 달라 화면이 어긋난다). 여기서는 문자열을 보여 주는 게 아니라 **오프셋 숫자(분)** 만
// 읽고, 서버에서만 돈다 — 그래서 그 원칙의 예외다. 손으로 만든 오프셋 표를 두지 않는 이유:
// 한국 1948~60·1987~88 서머타임, 1954~61 UTC+8:30 같은 역사적 규칙은 IANA 데이터가 안다.

export interface CivilTime {
  year: number;
  /** 1~12 */
  month: number;
  day: number;
  /** 0~23 */
  hour: number;
  /** 0~59 */
  minute: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/** 타임존별 포맷터 캐시. 모르는 이름이면 RangeError 를 던진다. */
function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" });
    formatters.set(timeZone, f);
  }
  return f;
}

const OFFSET_RE = /^GMT(?:([+-])(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?)?$/;

/** 그 순간 timeZone 의 UTC 오프셋(분, 동쪽 양수). 초가 붙은 지방시 오프셋은 분으로 반올림. */
export function offsetMinutes(timeZone: string, at: Date): number {
  const part = formatterFor(timeZone)
    .formatToParts(at)
    .find((p) => p.type === "timeZoneName");
  const m = part ? OFFSET_RE.exec(part.value) : null;
  if (!m) throw new Error(`타임존 오프셋을 읽을 수 없습니다: ${timeZone} → ${part?.value}`);
  if (!m[1]) return 0; // "GMT"
  const sign = m[1] === "-" ? -1 : 1;
  const hours = Number(m[2]);
  const minutes = Number(m[3] ?? 0);
  const seconds = Number(m[4] ?? 0);
  return sign * Math.round(hours * 60 + minutes + seconds / 60);
}

/**
 * 시계 시각 → UTC 순간.
 *
 * 오프셋은 순간에 따라 달라지므로 두 번 본다: 시계 시각을 UTC 로 가정한 순간의 오프셋으로
 * 한 번 빼고, 그 결과 순간의 오프셋이 다르면 그걸로 다시 뺀다. 서머타임 전환으로
 * 존재하지 않는 시각은 전환 전 오프셋으로 읽힌다.
 */
export function zonedToUtc(civil: CivilTime, timeZone: string): Date {
  const guess = Date.UTC(civil.year, civil.month - 1, civil.day, civil.hour, civil.minute);
  const o1 = offsetMinutes(timeZone, new Date(guess));
  let utc = guess - o1 * 60_000;
  const o2 = offsetMinutes(timeZone, new Date(utc));
  if (o2 !== o1) utc = guess - o2 * 60_000;
  return new Date(utc);
}

/** Intl 이 해석할 수 있는 타임존 이름인가. */
export function isValidTimeZone(timeZone: string): boolean {
  return canonicalTimeZone(timeZone) !== null;
}

/** 해석 가능하면 정규 이름(옛 별칭 → 현재 이름), 아니면 null. */
export function canonicalTimeZone(timeZone: string): string | null {
  try {
    return new Intl.DateTimeFormat(undefined, { timeZone }).resolvedOptions().timeZone;
  } catch {
    return null;
  }
}
