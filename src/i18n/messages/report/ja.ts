import type { ko } from "./ko";

export const ja: typeof ko = {
  headings: {
    overview: { category: "核となる性格", title: "そう見えるのには理由があります" },
    outerVsInner: { category: "外と内", title: "人から見た自分と、本当の内面" },
    strengths: { category: "持って生まれた強み", title: "こんな瞬間に輝きます" },
    cautions: { category: "気をつけたいパターン", title: "知らないうちに繰り返していること" },
    emotion: { category: "感情とストレス", title: "つらいとき、こんなパターンが出ます" },
    decisions: { category: "選択と決断", title: "大事な場面で、自分はどう動くか" },
    workStyle: { category: "働き方", title: "仕事で表れる自分のリズム" },
    environment: { category: "合う環境", title: "力がよく発揮される条件" },
    relating: { category: "人との向き合い方", title: "関係の中の自分" },
    love: { category: "恋愛と関係", title: "恋愛で繰り返す関係のパターン" },
    compatibility: { category: "相性", title: "あなたと合う人の特徴" },
    wealth: { category: "財", title: "お金が集まる形と、漏れていく場所" },
    playbook: { category: "自分をうまく使う", title: "自分の性質を味方にする方法" },
  },
  axes: {
    decisions: {
      deciding: "決めるとき",
      venturing: "新しいことに踏み出すとき",
      unsure: "確信が持てないとき",
      afterDeciding: "決めたあとは",
    },
    workStyle: {
      starting: "仕事を始めるとき",
      progressing: "仕事の進め方",
      collaborating: "一緒に働くとき",
      troubled: "仕事がこじれたとき",
      performing: "成果を出すとき",
    },
  },
  meta: {
    birthLine: (p) =>
      `${p.calendar} ${p.date}${p.leap ? " 閏月" : ""}${p.time ? ` ${p.time}` : ""} · ${p.dayPillar}`,
    dayPillar: (p) => `${p.hanja}日柱`,
  },
  chart: {
    toggle: "命式の根拠を詳しく見る",
    toggleSub: "命式 · 五行 · 通変星 · 大運",
    title: "命式 · 四柱",
    pillars: { hour: "時柱", day: "日柱", month: "月柱", year: "年柱" },
    dayMasterCell: "日干 · 我",
    elements: "五行の分布",
    yinYang: "陰陽の比率",
    yinYangCount: (yang: number, yin: number) => `陽 ${yang} · 陰 ${yin}`,
    yangEnd: "陽",
    yinEnd: "陰",
    strength: "日干の強弱",
    strengthEnds: ["身弱", "身強"],
    tags: "通変星 · 神殺 · 用神",
    tagCount: (name: string, n: number) => `${name} ×${n}`,
    daeun: "大運の流れ · 10年周期",
    ageRange: (from: number, to: number) => `${from}〜${to}歳`,
    disclaimer:
      "上の要素は個別の点数ではなく、互いの関係の中で総合的に読み解かれます。このレポートの結果はすべてこの命式のデータを根拠に書かれています。特定の五行が少ないというだけで良し悪しを決めつけることはありません。",
  },
  locked: {
    opening: "開いています…",
    unlock: "チケット1枚で全文を見る",
    loginCta: "ログインして全文を見る",
    question: "続きが気になりますか？",
  },
  unlockFailed: "レポートを開けませんでした",
  error: {
    title: "レポートを作れませんでした",
    desc: "解釈を書いている途中で問題が起きました。しばらくしてからもう一度お試しください。",
    retry: "再試行",
  },
  rateLimited: {
    title: "しばらくしてから開いてください",
    desc: "短い時間にレポートを作りすぎました。1時間後にもう一度試すか、ログインすると今すぐ続きを見られます。",
    cta: "ログインして続きを見る",
  },
  shell: { share: "共有" },
  compat: {
    good: "合いやすいタイプ",
    clash: "ぶつかりやすいタイプ",
    cta: {
      title: "実際の相手との相性が気になるなら",
      desc: "相手の生年月日を入れると、二人の間の流れが見えます。",
      label: "相性を見る →",
    },
  },
  env: {
    energizing: "力が湧く条件",
    draining: "消耗しやすい条件",
    roles: "強みが表れる場所",
  },
  outerInner: { outward: "人から見える姿", inner: "本当の内面" },
  relating: {
    cta: {
      title: "まわりの人は、自分にとってどんな存在？",
      desc: "一人ずつ加えると、その人が自分にとってどんな役割かが見えます。何人でも無料です。",
      label: "関係マップを開く →",
    },
  },
};
