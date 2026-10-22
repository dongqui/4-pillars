import type { RelationBadge, RelationKind, RelationLabel } from "@/lib/saju-core";
import type { VariantSectionKey } from "@/lib/matches/relation-copy";
import type { RelationTypeId } from "@/lib/matches/relation-types";
import type { FixedSectionKey, ko, SectionCopy } from "./ko";

export const ja: typeof ko = {
  types: {
    crush: { label: "恋人未満", roles: null },
    lover: { label: "恋人", roles: null },
    spouse: { label: "配偶者", roles: null },
    parent: { label: "親子", roles: ["親", "子"] },
    sibling: { label: "きょうだい", roles: null },
    friend: { label: "友人", roles: null },
    work: { label: "上司と部下", roles: ["上司", "部下"] },
    business: { label: "ビジネスパートナー", roles: null },
    teacher: { label: "師弟", roles: ["先生", "弟子"] },
    custom: { label: "その他", roles: null },
  } as Record<RelationTypeId, { label: string; roles: readonly [string, string] | null }>,
  sections: {
    crush: {
      closeness: { category: "近づき方", title: "二人の距離が縮まるとき" },
      presence: { category: "一緒にいるとき", title: "会うと自然に生まれる二人のリズム" },
      continuity: { category: "もっと近づいたら", title: "今より関係が深まったときの二人" },
      recovery: { category: "ぶつかった後", title: "ぎこちなくなった距離をまた縮める方法" },
      advice: { category: "うまく付き合うには", title: "この関係を心地よく続ける方法" },
    },
    lover: {
      closeness: { category: "近づき方", title: "二人の距離が縮まるとき" },
      presence: { category: "一緒にいるとき", title: "二人が会うと生まれる関係のリズム" },
      continuity: { category: "関係が深まるほど", title: "より多くの日常を分かち合うときの二人" },
      recovery: { category: "ぶつかった後", title: "離れてからまた近づく方法" },
      advice: { category: "うまく付き合うには", title: "この関係をもっと心地よくする方法" },
    },
    spouse: {
      closeness: { category: "心が近づく瞬間", title: "慣れた仲でもまたつながる方法" },
      presence: { category: "一緒にいるとき", title: "日常を分かち合う二人のリズム" },
      continuity: { category: "共に暮らすとき", title: "日常を長く分かち合う二人" },
      recovery: { category: "ぶつかった後", title: "離れてからまた近づく方法" },
      advice: { category: "うまく付き合うには", title: "長く一緒に過ごすのを楽にする方法" },
    },
    parent: {
      closeness: { category: "心が通う瞬間", title: "互いを理解するようになる方法" },
      presence: { category: "一緒にいるとき", title: "家族として向き合うと繰り返される場面" },
      continuity: { category: "家族として過ごすとき", title: "世話と自立のあいだで生まれる関係" },
      recovery: { category: "ぶつかった後", title: "また気楽に話せるようになる方法" },
      advice: { category: "うまく付き合うには", title: "互いにぶつかりにくく過ごす方法" },
    },
    sibling: {
      closeness: { category: "心が通う瞬間", title: "慣れの中で互いを理解する方法" },
      presence: { category: "一緒にいるとき", title: "家族として向き合うと繰り返される場面" },
      continuity: { category: "家族として共にいるとき", title: "慣れているからこそ表れやすい二人" },
      recovery: { category: "ぶつかった後", title: "また気楽に話せるようになる方法" },
      advice: { category: "うまく付き合うには", title: "比較と距離のあいだで楽になる方法" },
    },
    friend: {
      closeness: { category: "近づき方", title: "親しさと信頼が積み重なる過程" },
      presence: { category: "一緒にいるとき", title: "会うと自然に生まれる二人のリズム" },
      continuity: { category: "長く近くにいるなら", title: "時が経っても関係を続ける二人の方法" },
      recovery: { category: "ぶつかった後", title: "ぎこちなくなった関係をほぐす方法" },
      advice: { category: "うまく付き合うには", title: "この関係を長く楽に保つ方法" },
    },
    work: {
      closeness: { category: "信頼の積み重ね方", title: "一緒に働きながら呼吸が合っていく瞬間" },
      presence: { category: "仕事の場で", title: "同じ仕事を前に向き合うときの二人" },
      continuity: { category: "一緒に働くとき", title: "役割と責任が異なる二人の呼吸" },
      recovery: { category: "ぶつかった後", title: "仕事上の信頼を取り戻す方法" },
      advice: { category: "うまく付き合うには", title: "一緒に働きやすくなる方法" },
    },
    business: {
      closeness: { category: "信頼の積み重ね方", title: "同じ目標に向かって呼吸を合わせる過程" },
      presence: { category: "一緒に働くとき", title: "同じ仕事を前に向き合うときの二人" },
      continuity: { category: "一緒に事業を始めたら", title: "同じ目標と責任を分かち合うときの二人" },
      recovery: { category: "ぶつかった後", title: "協業を立て直していく方法" },
      advice: { category: "うまく付き合うには", title: "長く一緒に働きやすくなる方法" },
    },
    teacher: {
      closeness: { category: "信頼の積み重ね方", title: "教えと学びが自然に行き交う瞬間" },
      presence: { category: "向き合ったとき", title: "教え学ぶ場での二人" },
      continuity: { category: "学び教えるとき", title: "一人の経験がもう一人に届く方法" },
      recovery: { category: "ぶつかった後", title: "信頼と対話を取り戻す方法" },
      advice: { category: "うまく付き合うには", title: "教え学びやすくなる方法" },
    },
    custom: {
      closeness: { category: "関係が近づく方法", title: "互いへの信頼が深まる過程" },
      presence: { category: "一緒にいるとき", title: "二人が向き合ったときに表れるやり取り" },
      continuity: { category: "関係が続くほど", title: "時とともに表れる二人の姿" },
      recovery: { category: "ぶつかった後", title: "関係を立て直していく方法" },
      advice: { category: "うまく付き合うには", title: "この関係をもっと心地よくする方法" },
    },
  } as Record<RelationTypeId, Record<VariantSectionKey, { category: string; title: string }>>,
  fixedSections: {
    verdict: { category: "総評", title: null },
    chemistry: { category: "ケミストリー", title: "惹かれる点とぶつかる点" },
    eachSide: { category: "互いにとって", title: "同じ関係、違って見える立場" },
    change: { category: "共にいるほど変わること", title: "この関係が互いに残す変化" },
    triggers: { category: "揺らぐ瞬間", title: "関係が揺らぎやすい局面" },
  } as Record<FixedSectionKey, SectionCopy>,
  kinds: {
    생아: { name: "恩人", hint: "私を満たしてくれる気です。" },
    비아: { name: "相棒", hint: "気質が似ていて楽な間柄です。" },
    아생: { name: "身内", hint: "私が世話をしたくなる間柄です。" },
    아극: { name: "右腕", hint: "私が引っ張りやすい間柄です。" },
    극아: { name: "師", hint: "私を引き締めてくれる気です。" },
  } as Record<RelationKind, RelationLabel>,
  badges: {
    육합: { name: "ぴったり", hint: "日支がかみ合う組み合わせです。" },
    충: { name: "火花", hint: "日支が正面からぶつかる組み合わせです。" },
    동일일주: { name: "双子", hint: "日柱がまるごと同じです。" },
  } as Record<RelationBadge, RelationLabel>,
};
