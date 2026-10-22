import type { ko } from "./ko";

export const zh: typeof ko = {
  meta: { title: "首页" },
  header: {
    tickets: (n: number) => `使用券 ${n} 张`,
  },
  limit: "档案已满。删除一个就能保存新的。",
  empty: {
    title: "还没有角色",
    desc: "输入出生年月日时，就能从六十个角色中拿到属于你的一张。",
    cta: "看看我的角色",
  },
  identity: {
    noCharacter: "无法生成角色",
    addShort: "添加",
    add: "添加档案",
    addNew: "添加新档案",
    full: "档案已满",
    pickAria: "选择命盘",
    deleteAria: (name: string) => `删除 ${name} 的档案`,
    cannotTitle: "这个档案无法生成角色",
    cannotDesc: "保存的出生日期超出了可计算范围(1900〜2050年)。",
  },
  remove: {
    title: (name: string) => `要删除 ${name} 的档案吗?`,
    note: "会从列表中消失。用这个命盘看过的合盘结果会保留。用使用券打开的完整报告需要重新打开。无法撤销。",
    gone: "这个档案已经被删除了。请刷新页面。",
    failed: "没能删除档案。请稍后再试。",
    offline: "连接中断了。请再试一次。",
    cancel: "取消",
    confirm: "删除",
    pending: "正在删除...",
  },
  explore: {
    partlyFree: (price: string) => `${price} · 部分免费`,
    free: "免费",
    report: {
      eyebrow: "更深地了解自己",
      title: "报告",
      desc: "更深入地看看你的气质、思考方式和情绪纹理。",
      cta: "查看报告 →",
    },
    flow: {
      eyebrow: "这一年的我",
      title: "一年运势",
      desc: "选一个想了解的年份，从全年大势到每月的变化。",
      cta: "查看运势 →",
    },
    consult: {
      eyebrow: "想再多问一点时",
      title: "咨询",
      desc: "以你的八字为基础，聊聊现在放不下的事。",
      cta: "开始咨询 →",
    },
    map: {
      eyebrow: "人群中的我",
      title: "关系图",
      desc: "身边的人对你来说扮演着什么角色?",
      cta: "添加人物 →",
    },
    match: {
      eyebrow: "两个人的关系",
      title: "合盘",
      desc: "仔细看看你和某个人的关系。",
      cta: "查看合盘 →",
    },
  },
};
