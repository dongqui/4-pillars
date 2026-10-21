import { SECTIONS } from "@/app/api/saju/_lib/sections/registry";
import type { SectionKey } from "@/app/api/saju/_lib/sections/derive";

/**
 * 리포트(src/app/[locale]/report) 의 문구.
 *
 * `headings` 의 ko 는 레지스트리의 `heading` 을 **참조**한다 — 레지스트리가 한국어 원본이고
 * (프롬프트에는 실리지 않는 화면 문구다, 스펙 §4), 베끼면 어긋날 길만 생긴다. ja·en·zh 는 리터럴.
 */
export const ko = {
  headings: Object.fromEntries(
    (Object.keys(SECTIONS) as SectionKey[]).map((k) => [k, SECTIONS[k].heading]),
  ) as Record<SectionKey, { category: string; title: string }>,
  /** 히어로 상단 한 줄. 날짜·시각은 format.ts, 일주는 호출자가 그 언어로 넣는다. */
  meta: {
    birthLine: (p: { calendar: string; date: string; leap: boolean; time: string | null; dayPillar: string }) =>
      `${p.calendar} ${p.date}${p.leap ? " 윤달" : ""}${p.time ? ` ${p.time}` : ""} · ${p.dayPillar}`,
    /** "갑자일주" — ko 는 한글 간지, 나머지는 한자. */
    dayPillar: (p: { korean: string; hanja: string }) => `${p.korean}일주`,
  },
  chart: {
    toggle: "내 사주의 근거 자세히 보기",
    toggleSub: "원국 · 오행 · 십성 · 대운",
    title: "사주 원국 · 四柱",
    pillars: { hour: "시주 時", day: "일주 日", month: "월주 月", year: "년주 年" },
    dayMasterCell: "일간 · 我",
    elements: "오행 분포",
    yinYang: "음양 비율",
    yinYangCount: (yang: number, yin: number) => `양 ${yang} · 음 ${yin}`,
    yangEnd: "양陽",
    yinEnd: "음陰",
    strength: "일간 강약",
    strengthEnds: ["신약", "신강"] as readonly [string, string],
    tags: "십성 · 신살 · 용신",
    tagCount: (name: string, n: number) => `${name} ×${n}`,
    daeun: "대운 흐름 · 10년 주기",
    ageRange: (from: number, to: number) => `${from}–${to}세`,
    disclaimer:
      "위 요소들은 개별 점수가 아니라 서로의 관계 속에서 종합적으로 해석되며, 이 리포트의 모든 결과는 이 원국 데이터를 근거로 작성되었습니다. 특정 오행이 적다는 것만으로 좋고 나쁨을 단정하지 않습니다.",
  },
  locked: {
    opening: "여는 중이에요…",
    unlock: "이용권 1장으로 전체 보기",
    loginCta: "로그인하고 전체 결과 보기",
    question: "나머지 결과가 궁금하신가요?",
  },
  unlockFailed: "리포트를 열지 못했습니다",
  error: {
    title: "리포트를 만들지 못했어요",
    desc: "해석을 쓰는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.",
    retry: "다시 시도",
  },
  rateLimited: {
    title: "잠시 후에 다시 열어주세요",
    desc: "짧은 시간에 리포트를 너무 많이 만들었어요. 한 시간 뒤에 다시 시도하거나, 로그인하면 지금 이어서 볼 수 있어요.",
    cta: "로그인하고 이어서 보기",
  },
  shell: { share: "공유하기" },
  compat: {
    good: "잘 맞는 유형",
    clash: "부딪히기 쉬운 유형",
    cta: {
      title: "실제 상대와의 궁합이 궁금하다면",
      desc: "상대방의 생년월일을 입력하면 두 사람 사이의 흐름을 볼 수 있어요.",
      label: "궁합 보기 →",
    },
  },
  env: {
    energizing: "힘이 나는 조건",
    draining: "기운이 빠지는 조건",
    roles: "강점이 드러나는 자리",
  },
  outerInner: { outward: "남에게 보이는 모습", inner: "실제 내면" },
  relating: {
    cta: {
      title: "내 주변 사람들은 나에게 어떤 자리일까요?",
      desc: "한 사람씩 추가하면 그 사람이 나에게 어떤 역할인지 보여요. 몇 명이든 무료예요.",
      label: "관계 지도 열기 →",
    },
  },
};
