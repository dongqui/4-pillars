import { z } from "zod";
import { canonicalTimeZone } from "@/lib/saju-core";
import { findRegion, REGION_COUNTRIES } from "@/lib/regions";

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
   * 출생지는 두 모양이다 — 지역 목록에서 골랐거나, "그 외" 국가의 타임존만 골랐거나.
   * OTHER 는 경도가 없다 = 보정 없음(시계 시각이 그대로 시주). 시간을 모르면 null.
   * 타임존·경도로 푸는 일은 저장(createProfile)이 한다 — 본문은 사용자가 고른 것만 나른다.
   */
  birthPlace: z
    .discriminatedUnion("country", [
      z
        .object({
          country: z.enum(REGION_COUNTRIES),
          regionId: z.string().min(1),
        })
        .refine((bp) => findRegion(bp.country, bp.regionId) !== undefined, {
          message: "알 수 없는 지역",
          path: ["regionId"],
        }),
      z.object({
        country: z.literal("OTHER"),
        // 브라우저가 옛 별칭(Asia/Calcutta)을 줄 수 있어 목록 대조가 아니라 해석 가능 여부로
        // 검증하고 정규 이름으로 저장한다.
        timeZone: z.string().transform((v, ctx) => {
          const canonical = canonicalTimeZone(v);
          if (canonical === null) {
            ctx.addIssue({ code: "custom", message: "알 수 없는 타임존" });
            return z.NEVER;
          }
          return canonical;
        }),
      }),
    ])
    .nullable()
    .default(null),
  trueSolar: z.boolean().default(true),
});

export type CreateProfileBody = z.infer<typeof createProfileSchema>;
