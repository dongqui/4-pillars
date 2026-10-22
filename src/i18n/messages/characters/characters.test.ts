import { describe, it, expect } from "vitest";
import { CHARACTER_KEYS, characterOf } from "@/lib/saju-core";
import { expectParity, keyTree } from "../parity";
import { characterView, messages } from "./index";

describe("characters 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("ko 사전의 60 캐릭터 키가 엔진의 CHARACTER_KEYS 와 집합으로 같다", () => {
    expect(Object.keys(messages.ko.characters).sort()).toEqual([...CHARACTER_KEYS].sort());
  });

  it("characterView('ko') 는 엔진 객체와 같다", () => {
    const c = characterOf("갑", "자");
    expect(characterView("ko", c)).toEqual(c);
  });

  it("characterView 는 같은 모양의 새 객체를 돌려준다 — ja 는 장면명이 바뀐다", () => {
    const c = characterOf("병", "인");
    const v = characterView("ja", c);
    expect(v).not.toBe(c);
    expect(keyTree(v as unknown as Record<string, unknown>)).toEqual(
      keyTree(c as unknown as Record<string, unknown>),
    );
    expect(v.scene.name).not.toBe(c.scene.name);
  });

  it("판정 근거는 사전 함수로 조립된다", () => {
    const c = characterOf("갑", "자");
    expect(characterView("ko", c).internal.basis).toBe(c.internal.basis);
  });

  it("basis 는 그 언어의 패밀리 라벨·지지·십성 그룹을 조립한다", () => {
    const c = characterOf("갑", "자");
    expect(characterView("en", c).internal.basis).toBe(
      "Yang Wood Day Master sitting on 子 (Resource, deep water · midnight)",
    );
    expect(characterView("ja", c).family.label).toBe("甲木");
  });

  it("리뷰 수정 — '결'·'밝다'·'물꼬' 를 직역하지 않는다 (en grain · zh 纹理 · ja 明るい/水口)", () => {
    for (const key of CHARACTER_KEYS) {
      const en = messages.en.characters[key];
      const zh = messages.zh.characters[key];
      const ja = messages.ja.characters[key];
      const enText = [en.hook, ...en.chips, en.shadow, key === "기유" ? "" : en.desc].join(" ");
      expect(enText, `en ${key}`).not.toMatch(/\bgrain\b/);
      expect(enText, `en ${key}`).not.toMatch(/bright (eye|sense)/);
      expect([zh.hook, ...zh.chips, zh.desc, zh.shadow].join(" "), `zh ${key}`).not.toContain("纹理");
      const jaText = [ja.hook, ...ja.chips, ja.desc, ja.shadow].join(" ");
      expect(jaText, `ja ${key}`).not.toMatch(/(目|感覚)が明るい/);
      expect(jaText, `ja ${key}`).not.toContain("水口");
    }
  });

  it("en 일지 원리는 쉼표 대신 ' · ' 로 묶여 basis 괄호 안이 두 항목으로 읽힌다", () => {
    for (const p of Object.values(messages.en.principles)) expect(p).not.toContain(",");
  });

  it("장면명은 한 줄 — ja·zh 10자, en 20자 이하 (CharacterCard 의 9자 분기 기준)", () => {
    for (const key of CHARACTER_KEYS) {
      expect([...messages.ja.characters[key].sceneName].length, `ja ${key}`).toBeLessThanOrEqual(10);
      expect([...messages.zh.characters[key].sceneName].length, `zh ${key}`).toBeLessThanOrEqual(10);
      expect([...messages.en.characters[key].sceneName].length, `en ${key}`).toBeLessThanOrEqual(20);
    }
  });
});
