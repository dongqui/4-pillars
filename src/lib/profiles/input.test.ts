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

  it("그 외는 타임존을 정규 이름으로 받는다", () => {
    const r = createProfileSchema.safeParse({
      ...base,
      birthPlace: { country: "OTHER", timeZone: "Asia/Calcutta" },
    });
    expect(r.success).toBe(true);
    // 정규화 여부는 ICU 버전에 달려 있다 (saju-core/time-zone.test.ts 와 같은 완화)
    expect(r.data?.birthPlace).toMatchObject({ country: "OTHER" });
    expect((r.data?.birthPlace as { timeZone: string }).timeZone).toMatch(/^Asia\/(Kolkata|Calcutta)$/);
  });

  it("해석할 수 없는 타임존은 거부", () => {
    const r = createProfileSchema.safeParse({
      ...base,
      birthPlace: { country: "OTHER", timeZone: "Mars/Olympus" },
    });
    expect(r.success).toBe(false);
  });

  it("그 외에 regionId 만 오면 거부", () => {
    const r = createProfileSchema.safeParse({
      ...base,
      birthPlace: { country: "OTHER", regionId: "seoul" },
    });
    expect(r.success).toBe(false);
  });

  it("null 과 생략을 받는다", () => {
    expect(createProfileSchema.parse({ ...base, birthPlace: null }).birthPlace).toBeNull();
    expect(createProfileSchema.parse(base).birthPlace).toBeNull();
  });

  it("본문의 birthPlace 타입은 regions 의 BirthPlaceInput 에 대입된다", () => {
    const bp: CreateProfileBody["birthPlace"] = { country: "OTHER", timeZone: "UTC" };
    const assignable: BirthPlaceInput | null = bp;
    expect(assignable).toEqual(bp);
  });
});
