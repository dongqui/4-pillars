import type { ko } from "./ko";

export const zh: typeof ko = {
  headings: {
    overview: { category: "核心性格", title: "你给人这种印象，是有原因的" },
    outerVsInner: { category: "表与里", title: "别人眼中的你，和真实的内心" },
    strengths: { category: "天生的长处", title: "这些时刻你会发光" },
    cautions: { category: "要留意的模式", title: "不知不觉重复的事" },
    emotion: { category: "情绪与压力", title: "难受的时候，会出现这些模式" },
    decisions: { category: "选择与决定", title: "关键时刻，我会怎么做" },
    workStyle: { category: "工作方式", title: "工作中显露的独有节奏" },
    environment: { category: "合适的环境", title: "能力得以发挥的条件" },
    relating: { category: "与人相处的方式", title: "关系中的我" },
    love: { category: "恋爱与关系", title: "恋爱中反复出现的关系模式" },
    compatibility: { category: "相合类型", title: "和你合得来的人的特点" },
    wealth: { category: "财运", title: "钱怎么聚，又从哪里漏" },
    playbook: { category: "用好自己", title: "让自己的性格成为助力的方法" },
  },
  axes: {
    decisions: {
      deciding: "做决定时",
      venturing: "投入新事物时",
      unsure: "没有把握时",
      afterDeciding: "决定之后",
    },
    workStyle: {
      starting: "开始一件事时",
      progressing: "推进事情的方式",
      collaborating: "与人合作时",
      troubled: "事情出岔子时",
      performing: "出成果时",
    },
  },
  meta: {
    birthLine: (p) =>
      `${p.calendar} ${p.date}${p.leap ? " 闰月" : ""}${p.time ? ` ${p.time}` : ""} · ${p.dayPillar}`,
    dayPillar: (p) => `${p.hanja}日柱`,
  },
  chart: {
    toggle: "查看我命盘的依据",
    toggleSub: "命盘 · 五行 · 十神 · 大运",
    title: "命盘 · 四柱",
    pillars: { hour: "时柱", day: "日柱", month: "月柱", year: "年柱" },
    dayMasterCell: "日干 · 我",
    elements: "五行分布",
    yinYang: "阴阳比例",
    yinYangCount: (yang: number, yin: number) => `阳 ${yang} · 阴 ${yin}`,
    yangEnd: "阳",
    yinEnd: "阴",
    strength: "日干强弱",
    strengthEnds: ["身弱", "身强"],
    tags: "十神 · 神煞 · 用神",
    tagCount: (name: string, n: number) => `${name} ×${n}`,
    daeun: "大运走向 · 十年一运",
    ageRange: (from: number, to: number) => `${from}–${to}岁`,
    disclaimer:
      "以上各项不是单独打分，而是放在彼此的关系中综合解读。这份报告的所有结论都以这张命盘的数据为依据。某种五行偏少，本身并不代表好或坏。",
  },
  locked: {
    opening: "正在解锁…",
    unlock: "用 1 张使用券查看全文",
    loginCta: "登录后查看全部结果",
    question: "想看剩下的内容吗？",
  },
  unlockFailed: "报告解锁失败",
  error: {
    title: "没能生成报告",
    desc: "撰写解读时出了问题，请稍后再试。",
    retry: "重试",
  },
  rateLimited: {
    title: "请稍后再打开",
    desc: "短时间内生成的报告太多了。一小时后再试，或者登录后立刻继续查看。",
    cta: "登录后继续",
  },
  shell: { share: "分享" },
  compat: {
    good: "合得来的类型",
    clash: "容易相冲的类型",
    cta: {
      title: "想知道和具体某个人的合盘？",
      desc: "输入对方的出生日期，就能看到两人之间的走向。",
      label: "查看合盘 →",
    },
  },
  env: {
    energizing: "让你有劲的条件",
    draining: "让你泄气的条件",
    roles: "长处显露的位置",
  },
  outerInner: { outward: "别人眼中的样子", inner: "真实的内心" },
  relating: {
    cta: {
      title: "身边的人，对你来说是什么位置？",
      desc: "一个一个加进来，就能看到每个人对你扮演的角色。不限人数，免费。",
      label: "打开关系图 →",
    },
  },
};
