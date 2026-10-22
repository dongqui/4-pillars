import type { AgeGap, StrengthLevel, TieKind } from "@/lib/saju-core";
import type { ko } from "./ko";

export const ja: typeof ko = {
  strength: { 신강: "身強", 중화: "中和", 신약: "身弱" } as Record<StrengthLevel, string>,
  tie: {
    육합: "六合",
    삼합: "三合",
    충: "沖",
    형: "刑",
    해: "害",
    파: "破",
    원진: "怨嗔",
  } as Record<TieKind, string>,
  ageGap: { 또래: "同年代", 터울: "年の差", "한 세대 차": "一世代差" } as Record<AgeGap, string>,
  yongsinTag: (kind, element) => `${kind === "yongsin" ? "用神" : "喜神"} · ${element}`,
  elementProfile: {
    balanced: "五行がまんべんなく広がった構成です。",
    summary: (dominant, lacking) => `${dominant}の気が多く、${lacking}の気が少ない構成です。`,
    guiin: (lacking) => `${lacking}の気を持つ人が特に貴重です。`,
    absentNote: (lacking) => `${lacking}の気は命式に一文字もありません。`,
  },
};
