import type { AgeGap, StrengthLevel, TieKind } from "@/lib/saju-core";
import type { ko } from "./ko";

export const zh: typeof ko = {
  strength: { 신강: "身强", 중화: "中和", 신약: "身弱" } as Record<StrengthLevel, string>,
  tie: {
    육합: "六合",
    삼합: "三合",
    충: "冲",
    형: "刑",
    해: "害",
    파: "破",
    원진: "怨嗔",
  } as Record<TieKind, string>,
  ageGap: { 또래: "同龄", 터울: "有年龄差", "한 세대 차": "相差一代" } as Record<AgeGap, string>,
  yongsinTag: (kind, element) => `${kind === "yongsin" ? "用神" : "喜神"} · ${element}`,
  elementProfile: {
    balanced: "五行分布得比较均匀。",
    summary: (dominant, lacking) => `${dominant}的气偏多，${lacking}的气偏少。`,
    guiin: (lacking) => `带有${lacking}之气的朋友对你格外珍贵。`,
    absentNote: (lacking) => `命盘里一个${lacking}字都没有。`,
  },
};
