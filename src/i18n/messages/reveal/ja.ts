import type { ko } from "./ko";

export const ja: typeof ko = {
  loading: "キャラクターを探しています",
  title: (name: string) => (name ? `${name}さんのキャラクター` : "あなたのキャラクター"),
  start: "はじめる",
};
