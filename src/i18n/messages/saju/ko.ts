import type { AgeGap, StrengthLevel, TieKind } from "@/lib/saju-core";

/**
 * 엔진 표시명 가운데 common.terms 에 없는 것. 천간·지지·오행·음양·십성 이름은
 * common.terms 가 들고 있고, 이 네임스페이스의 어댑터(index.ts)가 거기서 읽는다 —
 * 같은 용어를 두 번 번역하지 않는다.
 *
 * 한글 리터럴 키(신강·육합…)는 엔진 타입 리터럴 그대로다. 값만 언어별이다.
 */
export const ko = {
  strength: { 신강: "신강", 중화: "중화", 신약: "신약" } as Record<StrengthLevel, string>,
  tie: {
    육합: "육합",
    삼합: "삼합",
    충: "충",
    형: "형",
    해: "해",
    파: "파",
    원진: "원진",
  } as Record<TieKind, string>,
  ageGap: { 또래: "또래", 터울: "터울", "한 세대 차": "한 세대 차" } as Record<AgeGap, string>,
  /** 리포트 원국 근거의 태그 — "용신 · 목". element 는 이미 그 언어의 오행 이름이다. */
  yongsinTag: (kind: "yongsin" | "huisin", element: string) =>
    `${kind === "yongsin" ? "용신" : "희신"} · ${element}`,
  /** src/lib/saju-core/element-profile.ts 의 문장. 오행 이름은 호출자가 그 언어로 넣는다. */
  elementProfile: {
    balanced: "오행이 고르게 퍼져 있는 구성이에요.",
    summary: (dominant: string, lacking: string) =>
      `${dominant} 기운이 많고 ${lacking} 기운이 적은 구성이에요.`,
    guiin: (lacking: string) => `${lacking} 기운을 지닌 친구가 특히 귀해요.`,
    absentNote: (lacking: string) => `${lacking} 기운은 원국에 한 글자도 없어요.`,
  },
};
