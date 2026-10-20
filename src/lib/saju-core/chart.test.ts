import { describe, expect, it } from "vitest";
import { buildChart } from "./chart";

describe("buildChart", () => {
  it("1990-05-15 14:30 서울 → 경오·신사·경진·계미", () => {
    const c = buildChart({ year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: "male" });
    expect(c.year.korean).toBe("경오");
    expect(c.month.korean).toBe("신사");
    expect(c.day.korean).toBe("경진");
    expect(c.hour?.korean).toBe("계미");
    expect(c.dayMaster).toBe("경");
    expect(c.year.stem).toBe("경");
    expect(c.year.branch).toBe("오");
    expect(c.day.branch).toBe("진");
  });

  it("시간 미입력 시 시주는 null", () => {
    const c = buildChart({ year: 1990, month: 5, day: 15, gender: "female" });
    expect(c.hour).toBeNull();
  });

  it("음력 입력을 양력으로 변환해 계산", () => {
    const c = buildChart({ year: 1990, month: 4, day: 21, calendar: "lunar", gender: "male" });
    expect(c.solar).toMatchObject({ year: 1990, month: 5, day: 15 });
  });

  it("윤달 여부에 따라 다른 양력·원국으로 계산한다 (2020 음력 4월 1일)", () => {
    const plain = buildChart({
      year: 2020, month: 4, day: 1, calendar: "lunar", isLeapMonth: false, gender: "male",
    });
    expect(plain.solar).toMatchObject({ year: 2020, month: 4, day: 23 });
    expect(plain.day.korean).toBe("병신");

    const leap = buildChart({
      year: 2020, month: 4, day: 1, calendar: "lunar", isLeapMonth: true, gender: "male",
    });
    expect(leap.solar).toMatchObject({ year: 2020, month: 5, day: 23 });
    expect(leap.day.korean).toBe("병인");
  });
});

describe("타임존", () => {
  const male = "male" as const;
  /** "KST 환산 후 경도 보정" 을 손으로 한 기대값: 보정 끈 채 진태양시 시각을 넣는다 */
  const expectHour = (y: number, m: number, d: number, h: number, min: number) =>
    buildChart({ year: y, month: m, day: d, hour: h, minute: min, gender: male, applyTimeCorrection: false })
      .hour?.korean;

  it("timeZone 없는 입력은 Asia/Seoul 과 같다", () => {
    const a = buildChart({ year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: male });
    const b = buildChart({
      year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: male, timeZone: "Asia/Seoul",
    });
    expect(b).toEqual(a);
  });

  it("도쿄 1990-05-15 14:30 (139.69): JST=KST 라 KST 입력 + 도쿄 경도와 같다", () => {
    const tokyo = buildChart({
      year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: male,
      timeZone: "Asia/Tokyo", longitude: 139.69,
    });
    const kst = buildChart({
      year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: male, longitude: 139.69,
    });
    expect(tokyo.hour?.korean).toBe(kst.hour?.korean);
    expect(tokyo.hour?.korean).toBe(expectHour(1990, 5, 15, 14, 49)); // 14:30 + 19분
  });

  it("상하이 2000-06-15 08:00 (121.47): KST 09:00 − 54분 = 08:06", () => {
    const c = buildChart({
      year: 2000, month: 6, day: 15, hour: 8, minute: 0, gender: male,
      timeZone: "Asia/Shanghai", longitude: 121.47,
    });
    expect(c.hour?.korean).toBe(expectHour(2000, 6, 15, 8, 6));
    expect(c.solar).toEqual({ year: 2000, month: 6, day: 15, hour: 9, minute: 0 });
  });

  it("뉴욕 2020-01-01 10:00 EST (−74.01): KST 는 다음 날 00:00 이지만 일주는 현지 날짜, 시주는 10:04", () => {
    const c = buildChart({
      year: 2020, month: 1, day: 1, hour: 10, minute: 0, gender: male,
      timeZone: "America/New_York", longitude: -74.01,
    });
    expect(c.day.korean).toBe(buildChart({ year: 2020, month: 1, day: 1, gender: male }).day.korean);
    expect(c.hour?.korean).toBe(expectHour(2020, 1, 1, 10, 4));
    expect(c.solar).toEqual({ year: 2020, month: 1, day: 2, hour: 0, minute: 0 });
  });

  it("뉴욕 2020-01-01 23:58 EST: 진태양시가 다음 날 00:02 여도 일주는 1 일", () => {
    const c = buildChart({
      year: 2020, month: 1, day: 1, hour: 23, minute: 58, gender: male,
      timeZone: "America/New_York", longitude: -74.01,
    });
    expect(c.day.korean).toBe(buildChart({ year: 2020, month: 1, day: 1, gender: male }).day.korean);
    expect(c.hour?.korean).toBe(expectHour(2020, 1, 1, 0, 2));
  });

  it("서울 1988-07-01 10:00 은 서머타임이라 KST 09:00 으로 읽힌다 — 고정 +9 와 다르다", () => {
    const dst = buildChart({
      year: 1988, month: 7, day: 1, hour: 10, minute: 0, gender: male, longitude: 126.98,
    });
    const fixed = buildChart({
      year: 1988, month: 7, day: 1, hour: 10, minute: 0, gender: male, longitude: 126.98,
      timeZone: "Etc/GMT-9",
    });
    expect(dst.solar).toEqual({ year: 1988, month: 7, day: 1, hour: 9, minute: 0 });
    expect(dst.hour?.korean).toBe(expectHour(1988, 7, 1, 8, 28));
    expect(dst.hour?.korean).not.toBe(fixed.hour?.korean);
  });

  it("보정을 끄면 시계 시각이 그대로 시주다 (그 외 국가)", () => {
    const c = buildChart({
      year: 2020, month: 3, day: 10, hour: 7, minute: 30, gender: male,
      timeZone: "Europe/London", applyTimeCorrection: false,
    });
    expect(c.hour?.korean).toBe(expectHour(2020, 3, 10, 7, 30));
    expect(c.solar).toEqual({ year: 2020, month: 3, day: 10, hour: 16, minute: 30 });
  });

  it("타임존만 주고 경도를 안 주면 보정하지 않는다 — 서울 자오선으로 보정하면 14시간 틀린다", () => {
    const c = buildChart({
      year: 2020, month: 1, day: 1, hour: 10, minute: 0, gender: male, timeZone: "America/New_York",
    });
    expect(c.hour?.korean).toBe(expectHour(2020, 1, 1, 10, 0));
  });

  it("도쿄 00:59 (139.69): 옛 만세력은 분 자리 올림을 빼먹어 자시였다 — 진태양시 01:18 축시가 맞다", () => {
    // 만세력의 보정은 분이 음수일 때만 60 을 더하고, 60 을 넘어도 시로 올리지 않았다.
    // 동경 135° 동쪽(일본 대부분)은 이 교정으로 분 ≥ 41 출생의 시주가 바뀐다.
    const c = buildChart({
      year: 1990, month: 5, day: 15, hour: 0, minute: 59, gender: male,
      timeZone: "Asia/Tokyo", longitude: 139.69,
    });
    expect(c.hour?.korean).toBe(expectHour(1990, 5, 15, 1, 18));
    expect(c.hour?.branch).toBe("축");
  });

  it("시간이 없으면 타임존과 무관하게 입력 날짜로 센다", () => {
    const c = buildChart({
      year: 2020, month: 1, day: 1, gender: male, timeZone: "America/New_York", longitude: -74.01,
    });
    expect(c.hour).toBeNull();
    expect(c.solar).toEqual({ year: 2020, month: 1, day: 1, hour: null, minute: 0 });
  });
});
