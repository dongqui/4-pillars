import type { ko } from "./ko";

export const ja: typeof ko = {
  support: { error: "不具合の報告", feedback: "フィードバックを送る", refund: "返金を依頼" },
  menuAria: "メニュー",
  accountAria: "アカウントメニュー",
  loginHint: "ログインすると、キャラクターとレポートがアカウントに保存されます。",
  login: "ログイン",
  logout: "ログアウト",
  mySaju: "マイ命式",
  honorific: (name: string) => `${name}さん`,
};
