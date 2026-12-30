import type { ko } from "./ko";

export const ja: typeof ko = {
  updated: (date: string) => `最終改定日: ${date}`,
  translationNote:
    "本書は韓国語版の翻訳です。内容に相違がある場合は、韓国語版が優先します。",
  nav: {
    terms: "利用規約",
    privacy: "プライバシーポリシー",
    refund: "返金ポリシー",
    business: "特定商取引法に基づく表記",
  },
};
