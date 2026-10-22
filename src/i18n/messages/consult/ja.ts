import type { ko } from "./ko";

export const ja: typeof ko = {
  meta: { title: "お悩み相談" },
  board: {
    eyebrow: "CONSULT",
    title: "お悩み相談",
    newButton: "新しい相談",
    ticketLabel: "チケット",
    ticketCount: (n: number) => `${n}枚`,
    perConsult: "相談1件につき1枚",
    prompt: "どんなお悩みですか？",
    placeholder: "お悩みを自由に書いてください",
    aria: "お悩みの入力",
    start: "チケット1枚で始める",
    calling: "相談員を呼んでいます…",
    startFailed: "相談を始められませんでした",
    offline: "接続が切れました。もう一度お試しください",
  },
  empty: {
    title: "まだ相談がありません",
    desc: "いま悩んでいることをそのまま書いてみてください。四柱をもとに答えを整理します。",
    cta: "相談を始める",
  },
  subject: { label: "相談に使う四柱" },
  ticketModal: {
    title: "チケットが必要です",
    desc: (turns: number) =>
      `相談1件を始めるにはチケット1枚が必要です。一度開くと、その相談で${turns}回まで話せます。`,
    balance: "保有チケット",
    count: (n: number) => `${n}枚`,
    buy: "チケットを購入する",
    later: "また今度にします",
  },
  list: {
    untitled: "まだ始めていない相談",
    done: "完了",
    progress: (used: number, limit: number) => `${used}/${limit}`,
  },
  date: {
    today: "今日",
    yesterday: "昨日",
    monthDay: (m: number, d: number) => `${m}月${d}日`,
  },
  room: {
    newTitle: "新しい相談",
    backAria: "相談一覧へ",
    closedBadge: "相談終了",
    closedNote: "この相談は終了しました。",
    startNew: "新しい相談を始める",
    remaining: (n: number) => `残り${n}回`,
    replyFailed: "返答を受け取れませんでした",
    offline: "接続が切れました。もう一度お試しください",
    typing: "相談員が返答を書いています",
  },
  composer: {
    placeholder: "お悩みを自由に書いてください",
    aria: "質問の入力",
    send: "送信",
  },
};
