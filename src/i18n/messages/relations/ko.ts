import type { RelationBadge, RelationKind, RelationLabel } from "@/lib/saju-core";
import type { VariantSectionKey } from "@/lib/matches/relation-copy";
import type { RelationTypeId } from "@/lib/matches/relation-types";

/** 유형과 무관하게 고정인 다섯 섹션. match/[id]/_lib/to-section-headings.ts 의 FIXED 와 같다. */
export type FixedSectionKey = "verdict" | "chemistry" | "eachSide" | "change" | "triggers";

export interface SectionCopy {
  category: string;
  title: string | null;
}

/**
 * 관계 표시 문구. ko 는 relation-types 의 label·roles, relation-copy 의 category·title,
 * relationship.ts 의 관계 종류·배지 라벨을 **리터럴로 복사**한 것이다 — 그 모듈들을 런타임으로
 * import 하면 프롬프트(angles·caution·lens)가 클라이언트 번들에 실린다. 복사가 어긋나지 않는지는
 * relations.test.ts 가 원본과 대조한다. ja·en·zh 는 같은 모양의 리터럴.
 *
 * 고정 역할("부모"·"자녀")은 DB·API 의 정식 값이 한국어다. 화면은 유형과 자리(0·1)로 여기서
 * 표시명을 찾고, 보내는 값은 relation-types 의 한국어 그대로다 (스펙 §3).
 */
export const ko = {
  types: {
    crush: { label: "썸", roles: null },
    lover: { label: "연인", roles: null },
    spouse: { label: "배우자", roles: null },
    parent: { label: "부모-자녀", roles: ["부모", "자녀"] },
    sibling: { label: "형제/자매", roles: null },
    friend: { label: "친구", roles: null },
    work: { label: "직장 상하", roles: ["윗사람", "아랫사람"] },
    business: { label: "사업 파트너", roles: null },
    teacher: { label: "선생-제자", roles: ["선생", "제자"] },
    custom: { label: "기타", roles: null },
  } as Record<RelationTypeId, { label: string; roles: readonly [string, string] | null }>,
  sections: {
    crush: {
      closeness: { category: "가까워지는 방식", title: "둘 사이의 거리가 좁혀질 때" },
      presence: { category: "함께 있을 때", title: "만났을 때 자연스럽게 생기는 두 사람의 리듬" },
      continuity: { category: "더 가까워진다면", title: "지금보다 관계가 깊어졌을 때의 두 사람" },
      recovery: { category: "부딪힌 다음", title: "어색해진 거리를 다시 좁히는 방식" },
      advice: { category: "잘 지내는 법", title: "이 관계를 편안하게 이어가는 방법" },
    },
    lover: {
      closeness: { category: "가까워지는 방식", title: "둘 사이의 거리가 좁혀질 때" },
      presence: { category: "함께 있을 때", title: "둘이 만나면 만들어지는 관계의 리듬" },
      continuity: { category: "관계가 깊어질수록", title: "더 많은 일상을 나누게 될 때의 두 사람" },
      recovery: { category: "부딪힌 다음", title: "멀어졌다가 다시 가까워지는 방식" },
      advice: { category: "잘 지내는 법", title: "이 관계를 더 편안하게 만드는 방법" },
    },
    spouse: {
      closeness: { category: "마음이 가까워지는 순간", title: "익숙한 사이에서도 다시 연결되는 방식" },
      presence: { category: "함께 있을 때", title: "일상을 나누는 두 사람의 리듬" },
      continuity: { category: "함께 살아갈 때", title: "일상을 오래 나누는 두 사람" },
      recovery: { category: "부딪힌 다음", title: "멀어졌다가 다시 가까워지는 방식" },
      advice: { category: "잘 지내는 법", title: "오래 함께 지내기를 편하게 만드는 방법" },
    },
    parent: {
      closeness: { category: "마음이 통하는 순간", title: "서로를 이해하게 되는 방식" },
      presence: { category: "함께 있을 때", title: "가족으로 마주 앉았을 때 반복되는 장면" },
      continuity: { category: "가족으로 지낼 때", title: "챙김과 독립 사이에서 만들어지는 관계" },
      recovery: { category: "부딪힌 다음", title: "다시 편하게 대화하게 되는 방식" },
      advice: { category: "잘 지내는 법", title: "서로 덜 부딪히며 지내는 방법" },
    },
    sibling: {
      closeness: { category: "마음이 통하는 순간", title: "익숙함 속에서 서로를 이해하는 방식" },
      presence: { category: "함께 있을 때", title: "가족으로 마주할 때 반복되는 장면" },
      continuity: { category: "가족으로 함께할 때", title: "익숙해서 더 쉽게 드러나는 두 사람" },
      recovery: { category: "부딪힌 다음", title: "다시 편하게 대화하게 되는 방식" },
      advice: { category: "잘 지내는 법", title: "비교와 거리 사이에서 편해지는 방법" },
    },
    friend: {
      closeness: { category: "가까워지는 방식", title: "친밀감과 신뢰가 쌓이는 과정" },
      presence: { category: "함께 있을 때", title: "만나면 자연스럽게 생기는 두 사람의 리듬" },
      continuity: { category: "오래 가까이 지낸다면", title: "시간이 지나도 관계를 이어가는 두 사람의 방식" },
      recovery: { category: "부딪힌 다음", title: "어색해진 관계를 푸는 방식" },
      advice: { category: "잘 지내는 법", title: "이 관계를 오래 편하게 두는 방법" },
    },
    work: {
      closeness: { category: "신뢰가 쌓이는 방식", title: "함께 일하며 호흡이 맞아가는 순간" },
      presence: { category: "일하는 자리에서", title: "같은 일을 놓고 마주할 때의 두 사람" },
      continuity: { category: "함께 일할 때", title: "역할과 책임이 다른 두 사람의 호흡" },
      recovery: { category: "부딪힌 다음", title: "업무 신뢰를 회복하는 방식" },
      advice: { category: "잘 지내는 법", title: "함께 일하기 편해지는 방법" },
    },
    business: {
      closeness: { category: "신뢰가 쌓이는 방식", title: "같은 목표를 향해 호흡을 맞추는 과정" },
      presence: { category: "같이 일할 때", title: "같은 일을 놓고 마주할 때의 두 사람" },
      continuity: { category: "함께 일을 벌인다면", title: "같은 목표와 책임을 나눌 때의 두 사람" },
      recovery: { category: "부딪힌 다음", title: "협업을 다시 맞춰 가는 방식" },
      advice: { category: "잘 지내는 법", title: "오래 같이 일하기 편해지는 방법" },
    },
    teacher: {
      closeness: { category: "신뢰가 쌓이는 방식", title: "가르침과 배움이 자연스럽게 오가는 순간" },
      presence: { category: "마주 앉았을 때", title: "가르치고 배우는 자리에서의 두 사람" },
      continuity: { category: "배우고 가르칠 때", title: "한 사람의 경험이 다른 사람에게 닿는 방식" },
      recovery: { category: "부딪힌 다음", title: "신뢰와 소통을 회복하는 방식" },
      advice: { category: "잘 지내는 법", title: "가르치고 배우기 편해지는 방법" },
    },
    custom: {
      closeness: { category: "관계가 가까워지는 방식", title: "서로에 대한 신뢰가 깊어지는 과정" },
      presence: { category: "함께 있을 때", title: "둘이 마주했을 때 나타나는 상호작용" },
      continuity: { category: "관계가 이어질수록", title: "시간이 지나며 드러나는 두 사람의 모습" },
      recovery: { category: "부딪힌 다음", title: "관계를 다시 맞춰 가는 방식" },
      advice: { category: "잘 지내는 법", title: "이 관계를 더 편안하게 만드는 방법" },
    },
  } as Record<RelationTypeId, Record<VariantSectionKey, { category: string; title: string }>>,
  fixedSections: {
    verdict: { category: "총평", title: null },
    chemistry: { category: "케미", title: "끌리는 지점과 부딪히는 지점" },
    eachSide: { category: "서로에게", title: "같은 관계, 다르게 보이는 자리" },
    change: { category: "함께할수록 달라지는 것", title: "이 관계가 서로에게 남기는 변화" },
    triggers: { category: "흔들리는 순간", title: "관계가 흔들리기 쉬운 국면" },
  } as Record<FixedSectionKey, SectionCopy>,
  kinds: {
    생아: { name: "귀인", hint: "나를 채워 주는 기운이에요." },
    비아: { name: "단짝", hint: "결이 닮아 편한 사이예요." },
    아생: { name: "내 사람", hint: "내가 챙겨 주게 되는 사이예요." },
    아극: { name: "오른팔", hint: "내가 이끌기 좋은 사이예요." },
    극아: { name: "스승", hint: "나를 다잡아 주는 기운이에요." },
  } as Record<RelationKind, RelationLabel>,
  badges: {
    육합: { name: "찰떡", hint: "일지가 맞물리는 조합이에요." },
    충: { name: "불꽃", hint: "일지가 정면으로 부딪히는 조합이에요." },
    동일일주: { name: "쌍둥이", hint: "일주가 통째로 같아요." },
  } as Record<RelationBadge, RelationLabel>,
};
