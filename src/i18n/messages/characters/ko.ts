import {
  BRANCH_PRINCIPLES,
  CHARACTER_COPY,
  type Branch,
  type CharacterCopy,
  type CharacterKey,
  type Stem,
} from "@/lib/saju-core";

/**
 * 60 캐릭터 표시 문구. ko 는 엔진 데이터(`characters-60.ts`)를 **참조**한다 — 엔진이 곧
 * 한국어 원본이라 베껴 두면 둘이 어긋날 길만 생긴다. ja·en·zh 는 같은 모양의 리터럴로 쓴다.
 *
 * `family.hanja` 와 캐릭터의 `hanja` 는 글자라 언어가 없다 — 여기 없다.
 * 판정 근거(`basis`)는 characters-60.ts 의 characterBasis 템플릿을 함수로 옮긴 것이다.
 */
export const ko = {
  families: {
    갑: { name: "큰나무형", label: "갑목" },
    을: { name: "들꽃형", label: "을목" },
    병: { name: "태양형", label: "병화" },
    정: { name: "등불형", label: "정화" },
    무: { name: "산맥형", label: "무토" },
    기: { name: "들판형", label: "기토" },
    경: { name: "무쇠형", label: "경금" },
    신: { name: "보석형", label: "신금" },
    임: { name: "바다형", label: "임수" },
    계: { name: "이슬형", label: "계수" },
  } as Record<Stem, { name: string; label: string }>,
  principles: BRANCH_PRINCIPLES as Record<Branch, string>,
  characters: CHARACTER_COPY as Record<CharacterKey, CharacterCopy>,
  /** "갑목 일간이 자(인성, 깊은 물·한밤) 위에 앉은 구조" */
  basis: (p: { familyLabel: string; branch: string; group: string; principle: string }) =>
    `${p.familyLabel} 일간이 ${p.branch}(${p.group}, ${p.principle}) 위에 앉은 구조`,
};
