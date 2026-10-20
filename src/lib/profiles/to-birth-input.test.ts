import { describe, it, expect } from "vitest";
import type { ProfileRow } from "./store";
import { toBirthInput } from "./to-birth-input";

const base: ProfileRow = {
  id: "3",
  name: "홍길동",
  gender: "male",
  calendar: "solar",
  isLeapMonth: false,
  birth: { year: 1990, month: 2, day: 20 },
  timeKnown: true,
  time: { hour: 4, minute: 30 },
  birthPlace: { country: "KR", regionId: "busan", timeZone: "Asia/Seoul", longitude: 129.08 },
  trueSolar: true,
  createdAt: "2026-07-31T00:00:00.000Z",
  isUnlocked: false,
  kind: "saved",
  deletedAt: null,
};

describe("toBirthInput", () => {
  it("생년월일·성별·달력을 그대로 옮긴다", () => {
    expect(toBirthInput(base)).toMatchObject({
      year: 1990,
      month: 2,
      day: 20,
      hour: 4,
      minute: 30,
      calendar: "solar",
      gender: "male",
    });
  });

  it("출생지가 있으면 저장된 타임존·경도를 그대로 넘기고 보정을 켠다", () => {
    const input = toBirthInput(base);
    expect(input.timeZone).toBe("Asia/Seoul");
    expect(input.applyTimeCorrection).toBe(true);
    // 부산 = 129.08 — 지역 목록이 아니라 행이 든 값이다
    expect(toBirthInput(base).longitude).toBe(129.08);
  });

  it("그 외 국가(경도 null)는 타임존만 넘기고 보정을 끈다", () => {
    const input = toBirthInput({
      ...base,
      birthPlace: { country: "OTHER", regionId: null, timeZone: "Europe/London", longitude: null },
    });
    expect(input.timeZone).toBe("Europe/London");
    expect(input.longitude).toBeUndefined();
    expect(input.applyTimeCorrection).toBe(false);
  });

  it("P2 이전의 null 출생지는 타임존·경도를 안 넘기고 보정은 그대로 둔다 — 엔진이 서울(127)로 센다", () => {
    const input = toBirthInput({ ...base, birthPlace: null });
    expect(input.timeZone).toBeUndefined();
    expect(input.longitude).toBeUndefined();
    expect(input.applyTimeCorrection).toBe(true);
  });

  it("시간을 모르면 hour·minute 이 undefined — 시주가 생기지 않는다", () => {
    // timeKnown 은 BirthInputSource 에 없다 — 시각을 버리는 판단은 프로필 행·드래프트를
    // 옮기는 쪽(toProfileRow · draftToSubject)에서 이미 끝나고, 여기는 time 만 본다.
    const input = toBirthInput({ ...base, time: null });
    expect(input.hour).toBeUndefined();
    expect(input.minute).toBeUndefined();
  });

  it("음력일 때만 isLeapMonth 를 넘긴다", () => {
    expect(toBirthInput({ ...base, calendar: "lunar", isLeapMonth: true }).isLeapMonth).toBe(true);
    expect(toBirthInput({ ...base, calendar: "solar", isLeapMonth: true }).isLeapMonth).toBeUndefined();
  });

  it("trueSolar 를 applyTimeCorrection 으로 넘긴다", () => {
    expect(toBirthInput(base).applyTimeCorrection).toBe(true);
    expect(toBirthInput({ ...base, trueSolar: false }).applyTimeCorrection).toBe(false);
  });
});
