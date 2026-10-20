import { describe, expect, it } from "vitest";
import type { BirthPlaceInput } from "@/lib/regions";
import { createProfileSchema, type CreateProfileBody } from "./input";

const base = {
  name: "홍길동",
  gender: "male",
  birth: { year: 1990, month: 5, day: 15 },
  time: { hour: 14, minute: 30 },
};

describe("createProfileSchema.birthPlace", () => {
  it("지역 모양을 받는다", () => {
    const r = createProfileSchema.safeParse({ ...base, birthPlace: { country: "US", regionId: "ny" } });
    expect(r.success).toBe(true);
    expect(r.data?.birthPlace).toEqual({ country: "US", regionId: "ny" });
  });

  it("없는 지역은 거부", () => {
    const r = createProfileSchema.safeParse({
      ...base,
      birthPlace: { country: "KR", regionId: "atlantis" },
    });
    expect(r.success).toBe(false);
  });

  it("지역 목록이 없는 나라는 국가 코드 + 그 나라의 타임존 모양을 받는다", () => {
    const r = createProfileSchema.safeParse({
      ...base,
      birthPlace: { country: "GB", timeZone: "Europe/London" },
    });
    expect(r.success).toBe(true);
    expect(r.data?.birthPlace).toEqual({ country: "GB", timeZone: "Europe/London" });
  });

  it("그 나라 목록에 없는 타임존은 거부 — 옛 별칭도(목록 대조라 정규화하지 않는다)", () => {
    expect(
      createProfileSchema.safeParse({ ...base, birthPlace: { country: "GB", timeZone: "Asia/Seoul" } }).success,
    ).toBe(false);
    expect(
      createProfileSchema.safeParse({ ...base, birthPlace: { country: "IN", timeZone: "Asia/Calcutta" } }).success,
    ).toBe(false);
    expect(
      createProfileSchema.safeParse({ ...base, birthPlace: { country: "GB", timeZone: "Mars/Olympus" } }).success,
    ).toBe(false);
  });

  it("모르는 국가 코드는 거부", () => {
    const r = createProfileSchema.safeParse({
      ...base,
      birthPlace: { country: "XX", timeZone: "Europe/London" },
    });
    expect(r.success).toBe(false);
  });

  it("지역 목록이 있는 나라를 타임존 모양으로 보내면 거부 — 지역 모양만 받는다", () => {
    const r = createProfileSchema.safeParse({
      ...base,
      birthPlace: { country: "US", timeZone: "America/New_York" },
    });
    expect(r.success).toBe(false);
  });

  it("타임존 모양에 regionId 만 오면 거부", () => {
    const r = createProfileSchema.safeParse({
      ...base,
      birthPlace: { country: "GB", regionId: "seoul" },
    });
    expect(r.success).toBe(false);
  });

  it("null 과 생략을 받는다", () => {
    expect(createProfileSchema.parse({ ...base, birthPlace: null }).birthPlace).toBeNull();
    expect(createProfileSchema.parse(base).birthPlace).toBeNull();
  });

  it("본문의 birthPlace 타입은 regions 의 BirthPlaceInput 에 대입된다", () => {
    const bp: CreateProfileBody["birthPlace"] = { country: "GB", timeZone: "Europe/London" };
    const assignable: BirthPlaceInput | null = bp;
    expect(assignable).toEqual(bp);
  });
});
