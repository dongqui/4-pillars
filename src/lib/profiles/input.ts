import { z } from "zod";
import { countryTimeZones, isCountryCode } from "@/lib/countries";
import { findRegion, isRegionCountry, REGION_COUNTRIES } from "@/lib/regions";

/**
 * POST /api/profiles 본문. 퍼널의 FunnelData 를 그대로 옮긴 모양이다.
 * 익명 드래프트(src/lib/drafts/store.ts)도 이 스키마로 검증한 값을 저장한다 —
 * Redis 에 들어가는 모양과 DB 에 들어가는 모양이 갈라지지 않게 한 벌만 둔다.
 *
 * saju API 의 parseRequest(수동 검증)와 달리 zod 를 쓰는 이유: 중첩 객체가 많고
 * 기본값이 필요해서, 손으로 쓰면 길이만 늘어난다.
 */
export const createProfileSchema = z.object({
  name: z.string().trim().min(1).max(20),
  gender: z.enum(["male", "female"]),
  calendar: z.enum(["solar", "lunar"]).default("solar"),
  isLeapMonth: z.boolean().default(false),
  birth: z.object({
    year: z.number().int().min(1900).max(2200),
    month: z.number().int().min(1).max(12),
    day: z.number().int().min(1).max(31),
  }),
  timeKnown: z.boolean().default(true),
  time: z
    .object({
      hour: z.number().int().min(0).max(23),
      minute: z.number().int().min(0).max(59),
    })
    .nullable()
    .default(null),
  /**
   * 출생지는 두 모양이다 — 지역 목록이 있는 나라(KR·JP·US·CN)는 지역을, 그 밖의 나라는
   * 국가 코드와 그 나라의 타임존을. 타임존 모양은 경도가 없다 = 보정 없음(시계 시각이 그대로
   * 시주). 시간을 모르면 null. 타임존·경도로 푸는 일은 저장(createProfile)이 한다 — 본문은
   * 사용자가 고른 것만 나른다.
   *
   * 타임존은 목록 대조다 — 화면이 그 나라 목록에서 고르게 하므로 옛 별칭이 올 일이 없고,
   * 지역 목록이 있는 나라를 타임존 모양으로 보내는 것은 받지 않는다(지역이 경도를 준다).
   */
  birthPlace: z
    .union([
      z
        .object({
          country: z.enum(REGION_COUNTRIES),
          regionId: z.string().min(1),
        })
        .refine((bp) => findRegion(bp.country, bp.regionId) !== undefined, {
          message: "알 수 없는 지역",
          path: ["regionId"],
        }),
      z
        .object({
          country: z.string().length(2),
          timeZone: z.string().min(1),
        })
        .refine(
          (bp) =>
            !isRegionCountry(bp.country) &&
            isCountryCode(bp.country) &&
            countryTimeZones(bp.country).includes(bp.timeZone),
          { message: "알 수 없는 국가 또는 그 나라의 타임존이 아님" },
        ),
    ])
    .nullable()
    .default(null),
  trueSolar: z.boolean().default(true),
});

export type CreateProfileBody = z.infer<typeof createProfileSchema>;
