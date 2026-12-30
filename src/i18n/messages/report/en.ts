import type { ko } from "./ko";

export const en: typeof ko = {
  headings: {
    overview: { category: "Core personality", title: "There's a reason you come across this way" },
    outerVsInner: { category: "Outside and in", title: "How others see you vs. who you are inside" },
    strengths: { category: "Natural strengths", title: "When you shine" },
    cautions: { category: "Patterns to watch", title: "What you repeat without noticing" },
    emotion: { category: "Emotion and stress", title: "How you react when things get hard" },
    decisions: { category: "Choices and decisions", title: "How you move when it matters" },
    workStyle: { category: "How you work", title: "The rhythm that shows up in your work" },
    environment: { category: "Where you fit", title: "Conditions that bring out your ability" },
    relating: { category: "How you relate", title: "You, in relationships" },
    love: { category: "Love and relationships", title: "The patterns that repeat in love" },
    compatibility: { category: "Compatibility", title: "The kind of person who suits you" },
    wealth: { category: "Wealth", title: "How money gathers, and where it leaks" },
    playbook: { category: "Working with yourself", title: "How to make your nature work for you" },
  },
  axes: {
    decisions: {
      deciding: "When making a decision",
      venturing: "When taking on something new",
      unsure: "When unsure",
      afterDeciding: "Once the decision is made",
    },
    workStyle: {
      starting: "Getting started",
      progressing: "How the work unfolds",
      collaborating: "Working with others",
      troubled: "When things go wrong",
      performing: "Delivering results",
    },
  },
  meta: {
    birthLine: (p) =>
      `${p.calendar} ${p.date}${p.leap ? " (leap month)" : ""}${p.time ? ` ${p.time}` : ""} · ${p.dayPillar}`,
    dayPillar: (p) => `${p.hanja} Day Pillar`,
  },
  chart: {
    toggle: "See the chart behind this reading",
    toggleSub: "Chart · Five Elements · Ten Gods · ten-year luck",
    title: "Birth chart · 四柱",
    pillars: { hour: "Hour 時", day: "Day 日", month: "Month 月", year: "Year 年" },
    dayMasterCell: "Day Master · 我",
    elements: "Five Elements",
    yinYang: "Yin / Yang",
    yinYangCount: (yang: number, yin: number) => `Yang ${yang} · Yin ${yin}`,
    yangEnd: "Yang 陽",
    yinEnd: "Yin 陰",
    strength: "Day Master strength",
    strengthEnds: ["Weak", "Strong"],
    tags: "Ten Gods · Stars · Useful God",
    tagCount: (name: string, n: number) => `${name} ×${n}`,
    daeun: "Luck pillars · 10-year cycles",
    ageRange: (from: number, to: number) => `Ages ${from}–${to}`,
    disclaimer:
      "These elements aren't individual scores. They're read together, in relation to each other, and everything in this report is grounded in this chart data. Having less of one element isn't good or bad on its own.",
  },
  locked: {
    opening: "Unlocking…",
    unlock: "Unlock the full report with 1 ticket",
    loginCta: "Log in to see the full report",
    question: "Curious about the rest?",
  },
  unlockFailed: "Couldn't unlock the report",
  error: {
    title: "Couldn't create your report",
    desc: "Something went wrong while writing the reading. Please try again in a moment.",
    retry: "Try again",
  },
  rateLimited: {
    title: "Please come back a little later",
    desc: "Too many reports were created in a short time. Try again in an hour, or log in to keep going right now.",
    cta: "Log in and continue",
  },
  shell: { share: "Share" },
  compat: {
    good: "Types that suit you",
    clash: "Types you tend to clash with",
    cta: {
      title: "Curious about someone in particular?",
      desc: "Enter their date of birth to see how the two of you fit together.",
      label: "See compatibility →",
    },
  },
  env: {
    energizing: "What gives you energy",
    draining: "What drains you",
    roles: "Where your strengths show",
  },
  outerInner: { outward: "How you appear to others", inner: "Who you are inside" },
  relating: {
    cta: {
      title: "What role do the people around you play in your life?",
      desc: "Add people one by one to see what role each plays for you. Free, no matter how many.",
      label: "Open the relationship map →",
    },
  },
};
