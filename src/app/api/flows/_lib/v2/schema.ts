import { z } from "zod";
import type { Locale } from "@/i18n/locales";
import { scaleMax, scaleMin } from "@/i18n/length";
import { v2Range } from "./lengths";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const DOMAIN = ["career", "money", "romance", "relationships"] as const;
const FOCUS = [...DOMAIN, "overall"] as const;
const SOURCE = ["overview", ...DOMAIN, "months"] as const; // closing 자기 참조는 enum 에서 막힌다

export type DomainKey = (typeof DOMAIN)[number];
export type FocusDomain = (typeof FOCUS)[number];

/**
 * trim 뒤 길이(JS length). 프롬프트 문서 §6 "앞뒤 공백은 검증 전에 trim".
 * 글자수는 ko 기준이라 언어 배율을 곱한다(i18n/length.ts) — 한 호출이 일곱 섹션·
 * 열두 달을 한 번에 내므로 한 필드의 길이 때문에 리포트 전체가 버려진다.
 */
const str = (locale: Locale, min: number, max: number) =>
  z.string().trim().min(scaleMin(locale, min)).max(scaleMax(locale, max));
const ranged = (locale: Locale, key: "headline" | "monthHeadline" | "closingTitle") => {
  const [min, max] = v2Range(locale, key);
  return z.string().trim().min(min).max(max);
};
const unique = <T>(msg: string) => (arr: T[], ctx: z.RefinementCtx) => {
  if (new Set(arr).size !== arr.length) ctx.addIssue({ code: "custom", message: msg });
};
const basisRefs = z.array(z.string().trim().min(1).max(64)).min(1).max(6).superRefine(unique("basisRefs 중복"));
const monthIndex = z.union(MONTHS.map((n) => z.literal(n)) as [z.ZodLiteral<number>, z.ZodLiteral<number>, ...z.ZodLiteral<number>[]]);

const claim = (l: Locale) => z.object({ conclusion: str(l, 1, 200), qualification: z.string().trim().max(scaleMax(l, 160)), basisRefs }).strict();
const monthLink = (l: Locale) => z.object({ monthIndex, note: str(l, 1, 120) }).strict();
const domain = (l: Locale) => z.object({
  headline: ranged(l, "headline"), opportunity: str(l, 1, 280), caution: str(l, 1, 280), action: str(l, 1, 160),
  monthLinks: z.array(monthLink(l)).max(2).superRefine((arr, ctx) => {
    if (new Set(arr.map((m) => m.monthIndex)).size !== arr.length) ctx.addIssue({ code: "custom", message: "monthLinks 달 중복" });
  }),
  basisRefs,
}).strict();
const monthItem = (l: Locale) => z.object({
  monthIndex, headline: ranged(l, "monthHeadline"), focusDomain: z.enum(FOCUS), body: str(l, 1, 360), action: str(l, 1, 140), basisRefs,
}).strict();

export const flowReportV2Schema = (l: Locale) => z.object({
  interpretation: z.object({
    annual: claim(l), focusDomain: z.enum(FOCUS),
    domains: z.object({ career: claim(l), money: claim(l), romance: claim(l), relationships: claim(l) }).strict(),
  }).strict(),
  sections: z.object({
    overview: z.object({ headline: ranged(l, "headline"), body: str(l, 1, 600), basisRefs }).strict(),
    career: domain(l), money: domain(l), romance: domain(l), relationships: domain(l),
    months: z.object({
      lead: str(l, 1, 240),
      items: z.array(monthItem(l)).length(12).superRefine((arr, ctx) => {
        for (let i = 0; i < arr.length; i++) {
          if (arr[i].monthIndex !== i + 1) { ctx.addIssue({ code: "custom", message: "months.items 는 1..12 오름차순·유일" }); return; }
        }
      }),
    }).strict(),
    closing: z.object({
      items: z.array(z.object({
        title: ranged(l, "closingTitle"), body: str(l, 1, 180),
        sourceKeys: z.array(z.enum(SOURCE)).min(1).max(2).superRefine(unique("sourceKeys 중복")),
      }).strict()).length(3),
    }).strict(),
  }).strict(),
}).strict();

export type FlowReportV2 = z.infer<ReturnType<typeof flowReportV2Schema>>;

/** tool parameters. $schema 는 지운다(v1 derive.ts 와 같은 처리). refine 은 JSON Schema 에 안 실린다 — 프롬프트 문장이 보완. */
export function flowReportToolSchema(locale: Locale): Record<string, unknown> {
  const s = z.toJSONSchema(flowReportV2Schema(locale)) as Record<string, unknown>;
  delete s.$schema;
  return s;
}
