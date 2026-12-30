import type { RelationBadge, RelationKind, RelationLabel } from "@/lib/saju-core";
import type { VariantSectionKey } from "@/lib/matches/relation-copy";
import type { RelationTypeId } from "@/lib/matches/relation-types";
import type { FixedSectionKey, ko, SectionCopy } from "./ko";

export const en: typeof ko = {
  types: {
    crush: { label: "Crush", roles: null },
    lover: { label: "Partner", roles: null },
    spouse: { label: "Spouse", roles: null },
    parent: { label: "Parent & child", roles: ["Parent", "Child"] },
    sibling: { label: "Siblings", roles: null },
    friend: { label: "Friend", roles: null },
    work: { label: "Manager & team member", roles: ["Manager", "Team member"] },
    business: { label: "Business partner", roles: null },
    teacher: { label: "Teacher & student", roles: ["Teacher", "Student"] },
    custom: { label: "Other", roles: null },
  } as Record<RelationTypeId, { label: string; roles: readonly [string, string] | null }>,
  sections: {
    crush: {
      closeness: { category: "How you get closer", title: "When the distance between you shrinks" },
      presence: { category: "When you're together", title: "The rhythm that forms naturally when you meet" },
      continuity: { category: "If you get closer", title: "The two of you once things go deeper" },
      recovery: { category: "After a clash", title: "How you close the gap after it gets awkward" },
      advice: { category: "Getting along", title: "How to keep this relationship comfortable" },
    },
    lover: {
      closeness: { category: "How you get closer", title: "When the distance between you shrinks" },
      presence: { category: "When you're together", title: "The rhythm the two of you create when you meet" },
      continuity: { category: "As it deepens", title: "The two of you as you share more of daily life" },
      recovery: { category: "After a clash", title: "How you drift apart and come back together" },
      advice: { category: "Getting along", title: "How to make this relationship more comfortable" },
    },
    spouse: {
      closeness: { category: "When hearts draw close", title: "How you reconnect even after years together" },
      presence: { category: "When you're together", title: "The rhythm of two people sharing daily life" },
      continuity: { category: "Living together", title: "Two people sharing daily life for the long haul" },
      recovery: { category: "After a clash", title: "How you drift apart and come back together" },
      advice: { category: "Getting along", title: "How to make the long run easier on both of you" },
    },
    parent: {
      closeness: { category: "When you understand each other", title: "How you come to see each other's side" },
      presence: { category: "When you're together", title: "The scenes that repeat when you sit down as family" },
      continuity: { category: "Living as family", title: "A bond built between caring and letting go" },
      recovery: { category: "After a clash", title: "How you get back to talking easily" },
      advice: { category: "Getting along", title: "How to clash less in daily life" },
    },
    sibling: {
      closeness: { category: "When you understand each other", title: "How familiarity turns into understanding" },
      presence: { category: "When you're together", title: "The scenes that repeat when you face each other as family" },
      continuity: { category: "Being family", title: "What familiarity brings out in the two of you" },
      recovery: { category: "After a clash", title: "How you get back to talking easily" },
      advice: { category: "Getting along", title: "Finding ease between comparison and distance" },
    },
    friend: {
      closeness: { category: "How you get closer", title: "How closeness and trust build up" },
      presence: { category: "When you're together", title: "The rhythm that forms naturally when you meet" },
      continuity: { category: "If you stay close", title: "How the two of you keep the bond over time" },
      recovery: { category: "After a clash", title: "How you untangle an awkward patch" },
      advice: { category: "Getting along", title: "How to keep this friendship easy for the long run" },
    },
    work: {
      closeness: { category: "How trust builds", title: "The moments you find your rhythm working together" },
      presence: { category: "On the job", title: "The two of you facing the same work" },
      continuity: { category: "Working together", title: "Two people with different roles and responsibilities" },
      recovery: { category: "After a clash", title: "How you rebuild trust at work" },
      advice: { category: "Getting along", title: "How to make working together easier" },
    },
    business: {
      closeness: { category: "How trust builds", title: "Finding your rhythm toward a shared goal" },
      presence: { category: "Working together", title: "The two of you facing the same work" },
      continuity: { category: "If you build something together", title: "Sharing the same goal and the same responsibility" },
      recovery: { category: "After a clash", title: "How you realign as partners" },
      advice: { category: "Getting along", title: "How to make working together easier over time" },
    },
    teacher: {
      closeness: { category: "How trust builds", title: "The moments teaching and learning flow naturally" },
      presence: { category: "Face to face", title: "The two of you where teaching and learning happen" },
      continuity: { category: "Teaching and learning", title: "How one person's experience reaches the other" },
      recovery: { category: "After a clash", title: "How you restore trust and dialogue" },
      advice: { category: "Getting along", title: "How to make teaching and learning easier" },
    },
    custom: {
      closeness: { category: "How you get closer", title: "How trust between you deepens" },
      presence: { category: "When you're together", title: "What happens when the two of you meet" },
      continuity: { category: "As it goes on", title: "What time reveals about the two of you" },
      recovery: { category: "After a clash", title: "How you realign the relationship" },
      advice: { category: "Getting along", title: "How to make this relationship more comfortable" },
    },
  } as Record<RelationTypeId, Record<VariantSectionKey, { category: string; title: string }>>,
  fixedSections: {
    verdict: { category: "Overall", title: null },
    chemistry: { category: "Chemistry", title: "Where you click and where you clash" },
    eachSide: { category: "To each other", title: "Same relationship, seen from two sides" },
    change: { category: "What changes over time", title: "What this relationship leaves in each of you" },
    triggers: { category: "Shaky moments", title: "Where this relationship tends to wobble" },
  } as Record<FixedSectionKey, SectionCopy>,
  kinds: {
    생아: { name: "Benefactor", hint: "An energy that fills you up." },
    비아: { name: "Kindred", hint: "On the same wavelength, easy to be around." },
    아생: { name: "My people", hint: "Someone you end up looking after." },
    아극: { name: "Right hand", hint: "Someone you lead well." },
    극아: { name: "Mentor", hint: "An energy that keeps you in line." },
  } as Record<RelationKind, RelationLabel>,
  badges: {
    육합: { name: "Perfect fit", hint: "Your Day Branches interlock." },
    충: { name: "Sparks", hint: "Your Day Branches collide head-on." },
    동일일주: { name: "Twins", hint: "Your Day Pillars are identical." },
  } as Record<RelationBadge, RelationLabel>,
};
