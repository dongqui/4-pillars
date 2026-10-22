import { describe, it, expect } from "vitest";
import {
  ELEMENTS,
  controlledBy,
  elementControls,
  elementGenerates,
  generatedBy,
  type Element,
} from "@/lib/saju-core";
import { LOCALES } from "@/i18n/locales";
import { ROLE_ORDER, type Feature, type RelationRole } from "@/app/[locale]/map/_data/roles";
import { expectParity } from "../parity";
import { displayTitle, messages, regionName, relationNote, t } from "./index";

const FEATURES: Feature[] = ["none", "yukhap", "chung"];

/**
 * 구역 배지는 w-[52px] 고정이다(RegionLabels). 15칸이 다 찬 지도에서 이웃 배지 중심 사이의
 * 화면 거리가 모바일에서 55.42px 뿐이라(radial.ts BADGE_PX) 글자 수 자체를 여기서 막는다 —
 * 9px 글꼴에 인원수까지 들어가야 하므로 CJK 는 3자, 라틴은 7자가 한계다.
 */
const TITLE_MAX = { ko: 3, ja: 3, zh: 3, en: 7 } as const;

/**
 * 내 일간 오행 × 구역 → 상대 구역의 일간 오행. 관계 엔진(relationship.ts 의 relationKind)과
 * 같은 생극 규칙을 saju-core 헬퍼로 다시 세운다 — 25칸의 문장이 엔진과 어긋난 채 배포될
 * 수 없게 하는 것이 이 테스트의 존재 이유다.
 */
function otherElement(my: Element, role: RelationRole): Element {
  switch (role) {
    case "fill": return generatedBy(my);        // 생아: 상대가 나를 생
    case "beside": return my;                    // 비아: 같은 오행
    case "express": return elementGenerates(my); // 아생: 내가 상대를 생
    case "move": return elementControls(my);     // 아극: 내가 상대를 극
    case "refine": return controlledBy(my);      // 극아: 상대가 나를 극
  }
}

describe("map 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("메타 제목·설명은 사전 함수", () => {
    expect(t("ko").meta.titleOf("김동진")).toBe("김동진님의 관계 지도");
    expect(t("ko").meta.description(3)).toBe("3명이 있는 관계 지도예요.");
    for (const l of LOCALES) {
      expect(t(l).meta.titleOf("Kim"), l).toContain("Kim");
      expect(t(l).meta.description(3), l).toContain("3");
    }
  });

  it("인원수 문구는 숫자를 품은 한 줄 — PeopleList 가 그 숫자를 찾아 강조한다", () => {
    expect(t("ko").list.total(5)).toBe("전체 5명");
    for (const l of LOCALES) {
      expect(t(l).list.total(12), l).toContain("12");
      expect(t(l).list.total(1), l).toContain("1");
    }
  });

  it("어댑터 — ko 는 지금 화면 값", () => {
    expect(displayTitle("ko", "fill", "chung")).toBe("쓴약");
    expect(regionName("ko", "beside")).toBe("동지");
    expect(t("ko").roles.features).toEqual({ yukhap: "六合", chung: "沖" });
  });
});

describe("별명 15칸 — 네 언어", () => {
  for (const l of LOCALES) {
    const titles = messages[l].roles.titles;
    const all = ROLE_ORDER.flatMap((r) => FEATURES.map((f) => titles[r][f]));

    it(`${l}: 15개가 서로 다르다 — 겹치면 어느 칸인지 알 수 없다`, () => {
      expect(new Set(all).size).toBe(15);
    });

    it(`${l}: ${TITLE_MAX[l]}자 이내, 공백 없음 — 52px 배지`, () => {
      for (const role of ROLE_ORDER) {
        for (const feature of FEATURES) {
          const title = titles[role][feature];
          expect([...title].length, `${l} ${role}/${feature} "${title}"`).toBeLessThanOrEqual(TITLE_MAX[l]);
          expect(title, `${l} ${role}/${feature}`).not.toMatch(/\s/);
        }
      }
    });

    // 한쪽 설명만 길거나 따뜻하면 그 순간 좋은 관계 / 나쁜 관계가 된다.
    it(`${l}: 六合 과 沖 의 길이 총합이 3 이상 기울지 않는다`, () => {
      const sum = (f: "yukhap" | "chung") =>
        ROLE_ORDER.reduce((n, r) => n + [...titles[r][f]].length, 0);
      expect(Math.abs(sum("yukhap") - sum("chung"))).toBeLessThanOrEqual(3);
    });
  }
});

describe("다리 문장 25칸 — 네 언어", () => {
  for (const l of LOCALES) {
    it(`${l}: 각 칸이 내 오행과 상대 오행을 자연어로 직접 부른다`, () => {
      const { bridge, natureWords } = messages[l].notes;
      for (const el of ELEMENTS) {
        for (const role of ROLE_ORDER) {
          // en 은 문장 첫머리가 대문자(Water)라 소문자로 비교한다.
          const sentence = bridge[el][role].toLowerCase();
          const mine = natureWords[el].toLowerCase();
          const theirs = natureWords[otherElement(el, role)].toLowerCase();
          expect(sentence, `${l} ${el}/${role} 에 내 오행(${mine})이 없다`).toContain(mine);
          expect(sentence, `${l} ${el}/${role} 에 상대 오행(${theirs})이 없다`).toContain(theirs);
        }
      }
    });
  }
});

describe("별명 단락 15칸 — 네 언어", () => {
  for (const l of LOCALES) {
    const nickname = messages[l].notes.nickname;

    it(`${l}: 六合 과 沖 의 무게 — 각 구역에서 짧은 쪽이 긴 쪽의 70% 이상이다`, () => {
      for (const role of ROLE_ORDER) {
        const a = [...nickname[role].yukhap].length;
        const b = [...nickname[role].chung].length;
        expect(Math.min(a, b) / Math.max(a, b), `${l} ${role}: yukhap ${a}자 vs chung ${b}자`)
          .toBeGreaterThanOrEqual(0.7);
      }
    });

    it(`${l}: 15개가 서로 다르다`, () => {
      const all = ROLE_ORDER.flatMap((r) => FEATURES.map((f) => nickname[r][f]));
      expect(new Set(all).size).toBe(15);
    });
  }
});

describe("relationNote", () => {
  it("ko 는 다리 문장과 별명 단락을 공백 하나로 잇는다", () => {
    const m = messages.ko.notes;
    expect(relationNote("ko", "목", "fill", "chung")).toBe(`${m.bridge.목.fill} ${m.nickname.fill.chung}`);
  });

  it("ja·zh 는 공백 없이 잇는다", () => {
    for (const l of ["ja", "zh"] as const) {
      const m = messages[l].notes;
      expect(relationNote(l, "목", "fill", "chung"), l).toBe(`${m.bridge.목.fill}${m.nickname.fill.chung}`);
    }
  });
});

/** 리뷰에서 잡힌 번역 규칙. 사용자에게 틀린 뜻이 나가던 자리라 문장이 아니라 규칙으로 잠근다. */
describe("번역 규칙 — 리뷰 고정", () => {
  const zh = messages.zh.notes;
  const ja = messages.ja.notes;
  const en = messages.en;

  it("zh 단락은 상대를 他/她 로 부르지 않는다 — ko 의 '이 사람' 은 성별이 없다", () => {
    for (const role of ROLE_ORDER) {
      for (const feature of FEATURES) {
        expect(zh.nickname[role][feature], `zh ${role}/${feature}`).not.toMatch(/[他她]/);
      }
      for (const el of ELEMENTS) expect(zh.bridge[el][role], `zh ${el}/${role}`).not.toMatch(/[他她]/);
    }
  });

  it("zh 沖 단락은 악의로 읽히는 带刺 를 쓰지 않는다 — 판단하지 않는다", () => {
    for (const role of ROLE_ORDER) expect(zh.nickname[role].chung, `zh ${role}`).not.toMatch(/带刺/);
  });

  it("ja 단락은 '気になる'(신경 쓰인다) 를 쓰지 않는다 — '기운이 된다' 의 오역이었다", () => {
    for (const role of ROLE_ORDER) {
      for (const feature of FEATURES) {
        expect(ja.nickname[role][feature], `ja ${role}/${feature}`).not.toMatch(/気になり/);
      }
    }
  });

  it("en 로딩·추가 문구는 보는 사람이 주인이라고 전제하지 않는다 — 공유 링크 방문자도 본다", () => {
    expect(en.shell.loading).not.toMatch(/\byour/i);
    expect(en.add.title).not.toMatch(/\byour/i);
    expect(en.add.desc).not.toMatch(/\byour/i);
  });
});
