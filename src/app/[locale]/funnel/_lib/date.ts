/** 달력 산술만. 표기는 src/i18n/format.ts 가 언어별로 한다. */
export function daysInMonth(y: number, m: number): number {
  return new Date(y, m, 0).getDate();
}

export function clampDay(y: number, m: number, d: number): number {
  return Math.min(d, daysInMonth(y, m));
}
