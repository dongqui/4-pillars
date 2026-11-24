import type { ko } from "./ko";

export const zh: typeof ko = {
  hero: {
    badge: "把八字，变成读懂自己的语言",
    title1: "你是",
    title2: "怎样的人？",
    lead: "不必一次全知道。从你想了解的开始，一项一项来。",
    pricing: { before: "你的角色", free: "免费", middle: "。想看得更深的内容，", after: "。" },
    perTicket: (price: string) => `每项 ${price}`,
    ctaNew: "生成我的报告",
    ctaMine: "查看我的报告",
    welcomeBack: (name: string) => `${name}，欢迎回来。上次的八字还为你保存着。`,
  },
  preview: {
    meta: "志宇 · 阳历 1993.06.14 04:30 · 甲子日柱",
    headline: "外表安静，内心却有自己的标准和不服输的劲",
    sub: "和人相处得来，但一定需要独处整理思绪的时间。",
    chips: ["谨慎的观察者", "独立判断", "责任感强"],
    sectionNo: "01 · 核心性格",
    sectionTitle: "你给人这种印象，是有原因的",
    noteTitle: "谨慎的观察者",
    noteBody: "甲木日干坐在子水之上，行动前会把局面看很久。这就是判断先于言语的原因。",
  },
  character: {
    title1: "六十张里，",
    title2: "最像你的那一张",
    body: "由出生日推出的六十种基本组合（六十甲子），我们用 Project Saju 的语言一一讲清楚。你的气质与长处，连容易忽略的一面，都在这一张上。",
    cta: "看我的角色",
  },
  cardStack: {
    oneOf: (n: number) => `${n}张中的一张`,
  },
  menu: {
    title: (price: string) => `免费开始，之后每项 ${price}`,
    lead: "角色免费。不用订阅，也不用成套购买，只解锁你想知道的。",
    note: "解锁过的内容随时可以回看。",
  },
  catalog: {
    character: { title: "我的角色", desc: "六十种里，我是哪一种。" },
    full_report: {
      title: "性格报告",
      desc: "气质与思维方式、长处与成长点。做决定的方式和适合的环境，一次解锁。",
    },
    compatibility: { title: "两人合盘", desc: "细看一段关系。" },
    consultation: {
      title: "咨询",
      desc: "以你的命盘为基础，聊聊此刻放在心上的事。",
    },
    yearly_flow: {
      title: "一年运势",
      desc: "选一个你在意的年份，从全年大势到每个月的变化。",
    },
  },
  trust: {
    title: "解读的标准",
    lead: "计算要准，解读要易懂。",
    badges: [
      { title: "基于传统命理", desc: "以流传已久的命理结构为基础来看。" },
      { title: "精确的万年历计算", desc: "按标准精确换算出生信息。" },
      { title: "有据可循的解读", desc: "不只给结论，也一并说明为什么这样读。" },
    ],
  },
  footer: {
    title1: "认识自己，",
    title2: "从第一步开始",
    lead: "只需输入出生日期，就能先看到你的角色。免费。",
    ctaNew: "开始",
    ctaMine: "看我的八字",
    company: {
      ceo: "代表人",
      registration: "营业执照号",
      mailOrder: "通信销售业备案号",
      phone: "电话",
      contact: "联系",
    },
    tagline: "把八字，变成读懂自己的语言。",
  },
  nav: {
    login: "登录",
    start: "开始",
    mySaju: "看我的八字",
  },
};
