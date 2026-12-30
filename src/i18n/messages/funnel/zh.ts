import type { ko } from "./ko";

const pad2 = (n: number) => String(n).padStart(2, "0");

export const zh: typeof ko = {
  layout: {
    eyebrow: "填写出生信息",
    title1: "只需告诉我们几项",
    title2: "就能为你解读命盘",
    lead: "出生信息越准确，报告就越深入。",
    secure: "🔒 你填写的信息会被安全保存",
    backAria: "返回",
  },
  footer: {
    prev: "← 上一步",
    next: "下一步",
    start: "开始解读",
  },
  stepper: {
    name: { label: "姓名", sub: "报告上显示的名字" },
    gender: { label: "性别", sub: "用于阴阳解读" },
    birth: { label: "出生日期", sub: "万年历换算" },
    time: { label: "出生时间", sub: "计算时柱" },
    birthplace: { label: "出生地", sub: "按地区校正" },
    review: { label: "确认", sub: "核对填写内容" },
  },
  leave: {
    title: "要放弃填写吗？",
    desc: "现在离开，已填写的信息会丢失。下次回来需要从头填写。",
    stay: "继续填写",
    leave: "离开",
  },
  calculating: {
    line: (name: string) => (name ? `正在为${name}排盘` : "正在为你排盘"),
  },
  name: {
    title: "告诉我你的名字",
    sub: "这是报告上显示的名字。",
    placeholder: "姓名",
    aria: "姓名",
  },
  gender: {
    title1: (name: string) => (name ? `请选择${name}的` : "请选择你的"),
    title2: "性别",
    sub: "用于阴阳解读。",
    aria: "性别",
    male: "男",
    female: "女",
  },
  birth: {
    title1: "请输入",
    title2: "出生日期",
    sub: "先选择历法。",
    solar: "阳历",
    lunar: "农历",
    lunarNote: "农历以韩国农历为准，偶尔会和中国农历相差一天。",
    placeholder: "选择出生日期",
    aria: "出生日期",
    leap: "闰月",
    leapHint: (month: number) => `如果出生在闰${month}月，请开启此项`,
    sheetTitle: "出生日期",
    wheel: {
      year: { label: "年", format: (v: number) => `${v}年` },
      month: { label: "月", format: (v: number) => `${v}月` },
      day: { label: "日", format: (v: number) => `${v}日` },
    },
  },
  time: {
    title1: "请告诉我",
    title2: "出生时间",
    sub: "用于计算时柱。",
    placeholder: "选择时间",
    aria: "出生时间",
    dontKnow: "不知道出生时间",
    sheetTitle: "出生时间",
    wheel: {
      hour: { label: "时", format: (v: number) => `${pad2(v)}时` },
      minute: { label: "分", format: (v: number) => `${pad2(v)}分` },
    },
  },
  place: {
    title: "你在哪里出生？",
    sub: "用出生地的时区和经度校正时柱。",
    searchPlaceholder: "搜索地区",
    searchAria: "搜索地区",
    noResult: "没有找到结果",
    dontKnow: "不确定（按该国代表地区计算）",
    singleZone: "按这个国家的时区计算。",
    noCorrection: "不做经度校正，按钟表时间看时柱。",
  },
  review: {
    title1: "请核对",
    title2: "填写的内容",
    sub: "没问题的话就开始解读。",
    keys: { name: "姓名", gender: "性别", birth: "出生日期", time: "出生时间", place: "出生地" },
    unknownPlace: "出生地未知",
    calendarLabel: (calendar: "solar" | "lunar", isLeapMonth: boolean, date: string | null) =>
      `${calendar === "solar" ? "阳历" : isLeapMonth ? "农历（闰月）" : "农历"} ${date ?? "-"}`,
  },
};
