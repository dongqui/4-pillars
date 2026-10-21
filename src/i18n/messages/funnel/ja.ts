import type { ko } from "./ko";

const pad2 = (n: number) => String(n).padStart(2, "0");

export const ja: typeof ko = {
  layout: {
    eyebrow: "命式の入力",
    title1: "いくつか教えていただければ",
    title2: "命式を読み解きます",
    lead: "出生情報が正確なほど、より深いレポートになります。",
    secure: "🔒 入力した情報は安全に保管されます",
    backAria: "戻る",
  },
  footer: {
    prev: "← 戻る",
    next: "次へ",
    start: "鑑定をはじめる",
  },
  stepper: {
    name: { label: "お名前", sub: "レポートに表示する名前" },
    gender: { label: "性別", sub: "陰陽の読み方に使います" },
    birth: { label: "生年月日", sub: "万年暦の換算" },
    time: { label: "生まれた時刻", sub: "時柱の計算" },
    birthplace: { label: "出生地", sub: "地域による補正" },
    review: { label: "確認", sub: "入力内容の確認" },
  },
  leave: {
    title: "入力をやめますか？",
    desc: "いま離れると、入力した情報は消えます。戻ってきたときは最初から入力し直しになります。",
    stay: "入力を続ける",
    leave: "やめる",
  },
  calculating: {
    line: (name: string) => (name ? `${name}さんの命式を立てています` : `あなたの命式を立てています`),
  },
  name: {
    title: "お名前を教えてください",
    sub: "レポートに表示する名前です。",
    placeholder: "お名前",
    aria: "お名前",
  },
  gender: {
    title1: (name: string) => (name ? `${name}さんの性別は` : "あなたの性別は"),
    title2: "どちらですか？",
    sub: "陰陽の読み方に使います。",
    aria: "性別",
    male: "男性",
    female: "女性",
  },
  birth: {
    title1: "生年月日を",
    title2: "入力してください",
    sub: "先に暦の種類を選んでください。",
    solar: "新暦",
    lunar: "旧暦",
    lunarNote: "旧暦は韓国の旧暦が基準です。中国の旧暦と、まれに1日ずれることがあります。",
    placeholder: "生年月日を選ぶ",
    aria: "生年月日",
    leap: "閏月",
    leapHint: (month: number) => `${month}月の閏月生まれならオンにしてください`,
    sheetTitle: "生年月日",
    wheel: {
      year: { label: "年", format: (v: number) => `${v}年` },
      month: { label: "月", format: (v: number) => `${v}月` },
      day: { label: "日", format: (v: number) => `${v}日` },
    },
  },
  time: {
    title1: "生まれた時刻を",
    title2: "教えてください",
    sub: "時柱の計算に使います。",
    placeholder: "時刻を選ぶ",
    aria: "生まれた時刻",
    dontKnow: "生まれた時刻がわかりません",
    sheetTitle: "生まれた時刻",
    wheel: {
      hour: { label: "時", format: (v: number) => `${pad2(v)}時` },
      minute: { label: "分", format: (v: number) => `${pad2(v)}分` },
    },
  },
  place: {
    title: "どこで生まれましたか？",
    sub: "出生地のタイムゾーンと経度で時柱を補正します。",
    searchPlaceholder: "地域を検索",
    searchAria: "地域を検索",
    noResult: "見つかりませんでした",
    dontKnow: "わかりません（その国の代表地域で計算します）",
    singleZone: "この国のタイムゾーンで計算します。",
    noCorrection: "経度補正なしで、時計の時刻のまま時柱を見ます。",
  },
  review: {
    title1: "入力内容を",
    title2: "確認してください",
    sub: "よければ鑑定をはじめます。",
    keys: { name: "お名前", gender: "性別", birth: "生年月日", time: "生まれた時刻", place: "出生地" },
    unknownPlace: "出生地不明",
    calendarLabel: (calendar: "solar" | "lunar", isLeapMonth: boolean, date: string | null) =>
      `${calendar === "solar" ? "新暦" : isLeapMonth ? "旧暦（閏月）" : "旧暦"} ${date ?? "-"}`,
  },
};
