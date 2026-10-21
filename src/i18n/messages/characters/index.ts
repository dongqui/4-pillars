import type { Locale } from "@/i18n/locales";
import { branchName, tenGodGroupName } from "@/i18n/messages/saju";
import type { Character } from "@/lib/saju-core";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type CharacterMessages = typeof ko;

export const messages: Record<Locale, CharacterMessages> = { ko, ja, en, zh };

export function t(locale: Locale): CharacterMessages {
  return messages[locale];
}

/**
 * 엔진이 만든 Character 의 표시 문구만 그 언어로 바꾼 새 객체. 모양은 그대로라 카드·리빌·홈이
 * 그대로 받는다. 프롬프트 쪽(consultations/facts)은 이 어댑터를 거치지 않는다 (P4).
 */
export function characterView(locale: Locale, c: Character): Character {
  const m = t(locale);
  const family = m.families[c.stem];
  const copy = m.characters[c.key];
  return {
    ...c,
    family: { ...c.family, name: family.name, label: family.label },
    scene: { ...c.scene, name: copy.sceneName, principle: m.principles[c.branch] },
    copy: { hook: copy.hook, chips: copy.chips, desc: copy.desc, shadow: copy.shadow },
    internal: {
      ...c.internal,
      basis: m.basis({
        familyLabel: family.label,
        branch: branchName(locale, c.branch),
        group: tenGodGroupName(locale, c.internal.tenGodGroup),
        principle: m.principles[c.branch],
      }),
    },
  };
}
