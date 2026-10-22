import type { ko } from "./ko";

export const ja: typeof ko = {
  back: "← 戻る",
  title: (brand: string) => `${brand}へようこそ`,
  lead1: "ソーシャルログインで3秒ではじめられます。",
  lead2: "はじめての方は自動で登録されます。",
  error: {
    oauth: "ログインできませんでした。もう一度お試しください。",
    email1: "メールアドレスの提供に同意すると登録できます。",
    email2: "決済の領収書をお送りするためにメールアドレスが必要です。",
    review: "ID(メールアドレス)またはパスワードが違います。",
    throttled: "試行回数が多すぎます。10分後にもう一度お試しください。",
  },
  provider: {
    kakao: "カカオで続ける",
    google: "Googleで続ける",
    line: "LINEで続ける",
    apple: "Appleで続ける",
  },
  recent: "最近のログイン",
  review: {
    or: "または",
    id: "IDまたはメールアドレス",
    password: "パスワード",
    submit: "ログイン",
  },
  notice: {
    before: (brand: string) => `続けると、${brand}の`,
    terms: "利用規約",
    between: "と",
    privacy: "プライバシーポリシー",
    after: "に同意したものとみなされます。",
  },
  secure: "🔒 入力した出生情報は安全に保管されます",
};
