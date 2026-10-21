import { BADGE_LABELS, RELATION_LABELS } from "@/lib/saju-core";
import type { RelationBadge, RelationKind, RelationLabel } from "@/lib/saju-core";
import { RELATION_COPY, VARIANT_SECTION_KEYS, type VariantSectionKey } from "@/lib/matches/relation-copy";
import { RELATION_TYPES, RELATION_TYPE_IDS, type RelationTypeId } from "@/lib/matches/relation-types";

/** 유형과 무관하게 고정인 다섯 섹션. match/[id]/_lib/to-section-headings.ts 의 FIXED 와 같다. */
export type FixedSectionKey = "verdict" | "chemistry" | "eachSide" | "change" | "triggers";

export interface SectionCopy {
  category: string;
  title: string | null;
}

/**
 * 관계 표시 문구. ko 는 엔진·매치 데이터를 **참조**한다 — relation-types 의 label·roles,
 * relation-copy 의 category·title(angles·caution·lens 는 프롬프트라 P4), relationship.ts 의
 * 관계 종류·배지 라벨. ja·en·zh 는 같은 모양의 리터럴로 쓴다.
 *
 * 고정 역할("부모"·"자녀")은 DB·API 의 정식 값이 한국어다. 화면은 유형과 자리(0·1)로 여기서
 * 표시명을 찾고, 보내는 값은 relation-types 의 한국어 그대로다 (스펙 §3).
 */
export const ko = {
  types: Object.fromEntries(
    RELATION_TYPE_IDS.map((id) => {
      const spec = RELATION_TYPES[id];
      const roles = spec.roles === null || spec.roles === "free" ? null : spec.roles;
      return [id, { label: spec.label, roles }];
    }),
  ) as Record<RelationTypeId, { label: string; roles: readonly [string, string] | null }>,
  sections: Object.fromEntries(
    RELATION_TYPE_IDS.map((id) => [
      id,
      Object.fromEntries(
        VARIANT_SECTION_KEYS.map((s) => {
          const { category, title } = RELATION_COPY[id][s];
          return [s, { category, title }];
        }),
      ),
    ]),
  ) as Record<RelationTypeId, Record<VariantSectionKey, { category: string; title: string }>>,
  fixedSections: {
    verdict: { category: "총평", title: null },
    chemistry: { category: "케미", title: "끌리는 지점과 부딪히는 지점" },
    eachSide: { category: "서로에게", title: "같은 관계, 다르게 보이는 자리" },
    change: { category: "함께할수록 달라지는 것", title: "이 관계가 서로에게 남기는 변화" },
    triggers: { category: "흔들리는 순간", title: "관계가 흔들리기 쉬운 국면" },
  } as Record<FixedSectionKey, SectionCopy>,
  kinds: RELATION_LABELS as Record<RelationKind, RelationLabel>,
  badges: BADGE_LABELS as Record<RelationBadge, RelationLabel>,
};
