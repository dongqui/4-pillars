import type { RelationBadge, RelationKind, RelationLabel } from "@/lib/saju-core";
import type { VariantSectionKey } from "@/lib/matches/relation-copy";
import type { RelationTypeId } from "@/lib/matches/relation-types";
import type { FixedSectionKey, ko, SectionCopy } from "./ko";

export const zh: typeof ko = {
  types: {
    crush: { label: "暧昧", roles: null },
    lover: { label: "恋人", roles: null },
    spouse: { label: "配偶", roles: null },
    parent: { label: "亲子", roles: ["父母", "子女"] },
    sibling: { label: "兄弟姐妹", roles: null },
    friend: { label: "朋友", roles: null },
    work: { label: "上下级", roles: ["上级", "下级"] },
    business: { label: "事业伙伴", roles: null },
    teacher: { label: "师生", roles: ["老师", "学生"] },
    custom: { label: "其他", roles: null },
  } as Record<RelationTypeId, { label: string; roles: readonly [string, string] | null }>,
  sections: {
    crush: {
      closeness: { category: "靠近的方式", title: "两人距离拉近的时候" },
      presence: { category: "在一起时", title: "见面时自然形成的两人节奏" },
      continuity: { category: "如果更亲近", title: "关系比现在更深时的两个人" },
      recovery: { category: "冲突之后", title: "把变得尴尬的距离重新拉近的方式" },
      advice: { category: "相处之道", title: "让这段关系舒服地延续下去的方法" },
    },
    lover: {
      closeness: { category: "靠近的方式", title: "两人距离拉近的时候" },
      presence: { category: "在一起时", title: "两人相遇时形成的关系节奏" },
      continuity: { category: "关系越深", title: "分享更多日常时的两个人" },
      recovery: { category: "冲突之后", title: "疏远后重新靠近的方式" },
      advice: { category: "相处之道", title: "让这段关系更舒服的方法" },
    },
    spouse: {
      closeness: { category: "心靠近的瞬间", title: "熟悉的关系里重新连结的方式" },
      presence: { category: "在一起时", title: "分享日常的两人节奏" },
      continuity: { category: "共同生活时", title: "长久分享日常的两个人" },
      recovery: { category: "冲突之后", title: "疏远后重新靠近的方式" },
      advice: { category: "相处之道", title: "让长久相伴更轻松的方法" },
    },
    parent: {
      closeness: { category: "心意相通的瞬间", title: "逐渐理解彼此的方式" },
      presence: { category: "在一起时", title: "作为家人面对面时反复出现的场景" },
      continuity: { category: "作为家人相处时", title: "在照顾与独立之间形成的关系" },
      recovery: { category: "冲突之后", title: "重新轻松对话的方式" },
      advice: { category: "相处之道", title: "彼此少些摩擦的相处方法" },
    },
    sibling: {
      closeness: { category: "心意相通的瞬间", title: "在熟悉中理解彼此的方式" },
      presence: { category: "在一起时", title: "作为家人面对时反复出现的场景" },
      continuity: { category: "作为家人同行时", title: "因为熟悉而更容易显露的两个人" },
      recovery: { category: "冲突之后", title: "重新轻松对话的方式" },
      advice: { category: "相处之道", title: "在比较与距离之间变得自在的方法" },
    },
    friend: {
      closeness: { category: "靠近的方式", title: "亲密与信任积累的过程" },
      presence: { category: "在一起时", title: "见面时自然形成的两人节奏" },
      continuity: { category: "如果长久亲近", title: "时间流逝也能维系关系的两人方式" },
      recovery: { category: "冲突之后", title: "化解尴尬关系的方式" },
      advice: { category: "相处之道", title: "让这段关系长久舒服的方法" },
    },
    work: {
      closeness: { category: "信任积累的方式", title: "一起工作时逐渐合拍的瞬间" },
      presence: { category: "在工作场合", title: "面对同一件工作时的两个人" },
      continuity: { category: "一起工作时", title: "角色与责任不同的两人配合" },
      recovery: { category: "冲突之后", title: "恢复工作信任的方式" },
      advice: { category: "相处之道", title: "让共事更轻松的方法" },
    },
    business: {
      closeness: { category: "信任积累的方式", title: "朝同一目标磨合的过程" },
      presence: { category: "一起工作时", title: "面对同一件工作时的两个人" },
      continuity: { category: "如果一起创业", title: "分担同一目标与责任时的两个人" },
      recovery: { category: "冲突之后", title: "重新磨合协作的方式" },
      advice: { category: "相处之道", title: "让长久共事更轻松的方法" },
    },
    teacher: {
      closeness: { category: "信任积累的方式", title: "教与学自然往来的瞬间" },
      presence: { category: "面对面时", title: "在教与学的场合里的两个人" },
      continuity: { category: "教与学时", title: "一个人的经验传递给另一个人的方式" },
      recovery: { category: "冲突之后", title: "恢复信任与沟通的方式" },
      advice: { category: "相处之道", title: "让教与学更轻松的方法" },
    },
    custom: {
      closeness: { category: "关系靠近的方式", title: "对彼此的信任加深的过程" },
      presence: { category: "在一起时", title: "两人面对面时出现的互动" },
      continuity: { category: "关系越久", title: "随时间显露的两人样貌" },
      recovery: { category: "冲突之后", title: "重新磨合关系的方式" },
      advice: { category: "相处之道", title: "让这段关系更舒服的方法" },
    },
  } as Record<RelationTypeId, Record<VariantSectionKey, { category: string; title: string }>>,
  fixedSections: {
    verdict: { category: "总评", title: null },
    chemistry: { category: "化学反应", title: "互相吸引的点和碰撞的点" },
    eachSide: { category: "对彼此而言", title: "同一段关系，不同的位置" },
    change: { category: "越相处越不同", title: "这段关系给彼此留下的变化" },
    triggers: { category: "动摇的瞬间", title: "关系容易动摇的局面" },
  } as Record<FixedSectionKey, SectionCopy>,
  kinds: {
    생아: { name: "贵人", hint: "是滋养我的气。" },
    비아: { name: "搭档", hint: "气质相近，相处自在。" },
    아생: { name: "自己人", hint: "是我会去照顾的人。" },
    아극: { name: "得力助手", hint: "是我适合带领的人。" },
    극아: { name: "导师", hint: "是约束我的气。" },
  } as Record<RelationKind, RelationLabel>,
  badges: {
    육합: { name: "天生一对", hint: "日支相合的组合。" },
    충: { name: "火花", hint: "日支正面相冲的组合。" },
    동일일주: { name: "双胞胎", hint: "日柱完全相同。" },
  } as Record<RelationBadge, RelationLabel>,
};
