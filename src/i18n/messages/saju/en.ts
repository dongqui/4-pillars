import type { AgeGap, StrengthLevel, TieKind } from "@/lib/saju-core";
import type { ko } from "./ko";

export const en: typeof ko = {
  strength: { 신강: "Strong", 중화: "Balanced", 신약: "Weak" } as Record<StrengthLevel, string>,
  tie: {
    육합: "Six Harmonies",
    삼합: "Three Harmonies",
    충: "Clash",
    형: "Punishment",
    해: "Harm",
    파: "Break",
    원진: "Resentment",
  } as Record<TieKind, string>,
  ageGap: { 또래: "Peers", 터울: "Age gap", "한 세대 차": "A generation apart" } as Record<AgeGap, string>,
  yongsinTag: (kind, element) => `${kind === "yongsin" ? "Useful God" : "Favorable God"} · ${element}`,
  elementProfile: {
    balanced: "Your Five Elements are spread fairly evenly.",
    summary: (dominant, lacking) => `Your chart leans ${dominant} and runs short on ${lacking}.`,
    guiin: (lacking) => `People who carry ${lacking} are especially good for you.`,
    absentNote: (lacking) => `There's not a single ${lacking} character in your chart.`,
  },
};
