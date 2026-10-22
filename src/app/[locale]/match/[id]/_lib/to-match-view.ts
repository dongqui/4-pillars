import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/match";
import { relationBadgeLabel, relationKindLabel, relationLabel } from "@/i18n/messages/relations";
import type { Synastry } from "@/lib/saju-core";
import type { RelationInput } from "@/lib/matches/relation-types";

export interface MatchBadgeView {
  name: string;
  hint: string;
}

export interface MatchHeroView {
  /** 결과 맨 위의 단계 라벨 */
  label: string;
  relationLabel: string;
  subject: { name: string; initial: string };
  counterpart: { name: string; initial: string };
  badges: MatchBadgeView[];
}

const initialOf = (name: string) => Array.from(name.trim())[0] ?? "?";

/**
 * 화면의 관계 이름. relation-types 의 relationLabel() 과 같은 판단이지만 그쪽은 프롬프트
 * 헤더와 겸용이라 ko 고정이다 — 화면은 언어별 사전을 읽는다.
 */
function relationLabelOf(locale: Locale, input: RelationInput): string {
  if (input.type === null) return t(locale).hero.pairLabel;
  if (input.type === "custom" && input.subjectRole && input.counterpartRole) {
    return t(locale).hero.customPair(input.subjectRole, input.counterpartRole);
  }
  return relationLabel(locale, input.type);
}

/**
 * 히어로 영역은 계산값만 쓴다 — LLM 없이 즉시 렌더되므로 <Suspense> 바깥에 둔다.
 * 관계 분류를 첫 배지로 항상 넣는 이유: 지지 배지는 없을 수 있는데,
 * 그때 배지 줄이 통째로 비면 라벨만 덩그러니 남는다.
 *
 * 단계 한 줄(synastry.label)은 엔진이 ko 로 만든 것이라 쓰지 않고, 같은 재료(kind·첫 배지)로
 * match 사전에서 다시 조립한다 — ko 는 엔진과 같은 문장이 나온다(match.test 가 대조).
 */
export function toMatchHeroView(
  locale: Locale,
  args: {
    synastry: Synastry;
    relation: RelationInput;
    subjectName: string;
    counterpartName: string;
  },
): MatchHeroView {
  const { synastry } = args;
  const m = t(locale).hero;
  const kind = relationKindLabel(locale, synastry.relation.kind);
  const firstBadge = synastry.relation.badges[0];

  return {
    label: m.label(firstBadge ? m.badgePrefix[firstBadge] : null, m.kind[synastry.relation.kind]),
    relationLabel: relationLabelOf(locale, args.relation),
    subject: { name: args.subjectName, initial: initialOf(args.subjectName) },
    counterpart: { name: args.counterpartName, initial: initialOf(args.counterpartName) },
    badges: [
      { name: kind.name, hint: kind.hint },
      ...synastry.relation.badges.map((b) => {
        const badge = relationBadgeLabel(locale, b);
        return { name: badge.name, hint: badge.hint };
      }),
    ],
  };
}
