import type { Branch, Stem } from "@/lib/saju-core";

/**
 * 간지의 핀인. en 의 [사실] 블록이 한자 간지 옆에 병기한다(`甲子 (Jia-Zi)`) —
 * 영어권 BaZi 자료가 쓰는 표기라 모델이 한자만 볼 때보다 안정적으로 알아듣는다.
 * 화면에는 쓰지 않는다(en 화면은 common.terms.stem/branch 의 한자만 보여 준다).
 */
export const STEM_PINYIN: Record<Stem, string> = {
  갑: "Jia", 을: "Yi", 병: "Bing", 정: "Ding", 무: "Wu",
  기: "Ji", 경: "Geng", 신: "Xin", 임: "Ren", 계: "Gui",
};

export const BRANCH_PINYIN: Record<Branch, string> = {
  자: "Zi", 축: "Chou", 인: "Yin", 묘: "Mao", 진: "Chen", 사: "Si",
  오: "Wu", 미: "Wei", 신: "Shen", 유: "You", 술: "Xu", 해: "Hai",
};
