// SajuAnalysis(계산값) → 리포트 01 "근거 자세히 보기" 패널.
// LLM 은 여기 관여하지 않는다. 숫자를 지어내지 못하게 하려고 계산값은 전부 여기서 만든다.
// 표시명(간지 읽기·십성·강약·용신 태그)은 saju 어댑터가 그 언어로 바꾼다 — 엔진은 한국어 키로 돈다.

import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/report";
import {
  ELEMENT_ORDER,
  branchName,
  elementSlug,
  isYang,
  elementName,
  stemName,
  strengthName,
  tenGodName,
  yongsinTag,
} from "@/i18n/messages/saju";
import type { SajuAnalysis, TenGod } from "@/lib/saju-core";
import { STEMS } from "@/lib/saju-core/data/stems";
import { BRANCHES } from "@/lib/saju-core/data/branches";
import type {
  ChartEvidence,
  ElementCount,
  EvidenceTag,
  PillarCell,
  PillarColumn,
} from "./report-content";



/** 화면은 시→년 순으로 읽는다 (오른쪽이 년주). */
const SLOTS = ["hour", "day", "month", "year"] as const;

export function toChartEvidence(locale: Locale, analysis: SajuAnalysis, year: number): ChartEvidence {
  const { chart, elements, tenGods, strength, yongsin, daeun } = analysis;
  const m = t(locale).chart;

  // 십성은 (자리, 천간/지지)로 찾는다
  const tenGodAt = (slot: string, kind: "stem" | "branch") =>
    tenGods.cells.find((c) => c.position === slot && c.kind === kind)?.tenGod ?? null;
  const tenGodLabel = (g: TenGod | null) => (g === null ? "-" : tenGodName(locale, g));

  const pillars: PillarColumn[] = [];
  for (const slot of SLOTS) {
    const pillar = chart[slot];
    if (!pillar) continue; // 시주 미입력
    const isDayMaster = slot === "day";
    const stem: PillarCell = {
      char: pillar.hanja[0],
      reading: stemName(locale, pillar.stem),
      element: elementSlug(STEMS[pillar.stem].element),
      tenGod: isDayMaster ? m.dayMasterCell : tenGodLabel(tenGodAt(slot, "stem")),
    };
    const branch: PillarCell = {
      char: pillar.hanja[1],
      reading: branchName(locale, pillar.branch),
      element: elementSlug(BRANCHES[pillar.branch].element),
      tenGod: tenGodLabel(tenGodAt(slot, "branch")),
    };
    pillars.push(isDayMaster ? { slot, isDayMaster, stem, branch } : { slot, stem, branch });
  }

  const max = Math.max(...ELEMENT_ORDER.map((el) => elements.counts[el]));
  const elementBars: ElementCount[] = ELEMENT_ORDER.map((el) => ({
    element: elementSlug(el),
    name: elementName(locale, el),
    count: elements.counts[el],
    max,
  }));

  // 음양은 원국 8자(천간 + 지지 본기) 기준 — elements.total 과 같은 집계 범위.
  // 지지는 본기 천간의 음양을 따른다 (elements 집계와 같은 규칙).
  let yang = 0;
  let yin = 0;
  for (const slot of SLOTS) {
    const pillar = chart[slot];
    if (!pillar) continue;
    for (const stem of [pillar.stem, BRANCHES[pillar.branch].mainStem]) {
      if (isYang(STEMS[stem].yinYang)) yang += 1;
      else yin += 1;
    }
  }

  // 태그: 신강약 · 용신 · 희신 · 개수가 많은 십성 상위 3개.
  // 신살(역마·화개 등)은 saju-core 에 계산이 없어 넣지 않는다.
  const topTenGods = (Object.entries(tenGods.distribution) as [TenGod, number][])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const tags: EvidenceTag[] = [
    { label: strengthName(locale, strength.level), tone: "accent" },
    { label: yongsinTag(locale, "yongsin", yongsin.yongsin), tone: "metal" },
    { label: yongsinTag(locale, "huisin", yongsin.huisin), tone: "fire" },
    ...topTenGods.map(([name, n]): EvidenceTag => ({
      label: n > 1 ? m.tagCount(tenGodName(locale, name), n) : tenGodName(locale, name),
      tone: "neutral",
    })),
  ];

  // daeun.periods[].startAge 는 세는 나이 기준(luck.ts 주석 참고: "세는 나이 기준 대운수 …").
  // 만 나이(year - solar.year)로 비교하면 경계에서 대운이 하나씩 밀려 잘못 표시된다.
  // 세는 나이는 "태어난 해를 1살로 센다" → 해당 연도 - 출생 연도 + 1.
  const age = year - chart.solar.year + 1;
  const daeunStrip = daeun.periods.map((p) => ({
    gan: p.pillarHanja,
    age: m.ageRange(p.startAge, p.startAge + 9),
    ...(age >= p.startAge && age < p.startAge + 10 ? { now: true } : {}),
  }));

  return {
    pillars,
    elements: elementBars,
    yinYang: { yang, yin },
    strength: { level: strengthName(locale, strength.level), percent: Math.round(strength.ratio * 100) },
    tags,
    daeunStrip,
    disclaimer: m.disclaimer,
  };
}
