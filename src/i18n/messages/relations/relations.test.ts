import { describe, it, expect } from "vitest";
import { RELATION_COPY } from "@/lib/matches/relation-copy";
import { RELATION_TYPE_IDS } from "@/lib/matches/relation-types";
import { expectParity } from "../parity";
import {
  fixedSectionCopy,
  messages,
  relationBadgeLabel,
  relationKindLabel,
  relationLabel,
  roleLabels,
  sectionCopy,
} from "./index";

describe("relations 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("유형 라벨과 역할 — ko 는 relation-types 의 값", () => {
    expect(relationLabel("ko", "lover")).toBe("연인");
    expect(roleLabels("ko", "parent")).toEqual(["부모", "자녀"]);
    expect(roleLabels("ko", "lover")).toBeNull();
    expect(roleLabels("ko", "custom")).toBeNull();
  });

  it("유형×섹션 카피 — ko 는 relation-copy 의 category·title 과 같다", () => {
    for (const type of RELATION_TYPE_IDS) {
      const { category, title } = RELATION_COPY[type].closeness;
      expect(sectionCopy("ko", type, "closeness")).toEqual({ category, title });
    }
  });

  it("고정 섹션 — 총평은 제목이 없다", () => {
    expect(fixedSectionCopy("ko", "verdict")).toEqual({ category: "총평", title: null });
    expect(fixedSectionCopy("ko", "chemistry").title).toBe("끌리는 지점과 부딪히는 지점");
  });

  it("관계 종류·배지 라벨 — ko 는 relationship.ts 의 값", () => {
    expect(relationKindLabel("ko", "생아").name).toBe("귀인");
    expect(relationBadgeLabel("ko", "충").name).toBe("불꽃");
  });

  it("ja·en·zh 는 자기 말 — 역할 튜플과 총평 null 은 모양이 같다", () => {
    expect(relationLabel("en", "lover")).toBe("Partner");
    expect(roleLabels("ja", "parent")).toEqual(["親", "子"]);
    expect(roleLabels("zh", "lover")).toBeNull();
    expect(fixedSectionCopy("en", "verdict")).toEqual({ category: "Overall", title: null });
    expect(relationKindLabel("zh", "생아").name).toBe("贵人");
    expect(relationBadgeLabel("ja", "동일일주").name).toBe("双子");
  });

  it("리뷰 수정 — 뜻이 바뀌는 라벨: ja 썸은 짝사랑이 아니고, en 단짝은 최상급이 아니고, en 직장 상하는 라벨과 역할이 같은 말", () => {
    expect(relationLabel("ja", "crush")).toBe("恋人未満");
    expect(relationKindLabel("en", "비아").name).toBe("Kindred");
    expect(relationKindLabel("en", "비아").hint).not.toContain("grain");
    // "Subordinate" 는 제품 화면에서 쓰지 않는 차가운 말이라 바꿨다(2026-11 품질 검토). 라벨과 역할이 같은 말인 것은 그대로.
    expect(relationLabel("en", "work")).toBe("Manager & team member");
    expect(roleLabels("en", "work")).toEqual(["Manager", "Team member"]);
  });
});

describe("ko 리터럴은 원본 데이터와 어긋나지 않는다 — 런타임 참조 대신 복사한 값", () => {
  it("유형 라벨·역할은 RELATION_TYPES, 섹션은 RELATION_COPY 전 칸", async () => {
    const { RELATION_TYPES } = await import("@/lib/matches/relation-types");
    const { VARIANT_SECTION_KEYS } = await import("@/lib/matches/relation-copy");
    for (const id of RELATION_TYPE_IDS) {
      const spec = RELATION_TYPES[id];
      expect(messages.ko.types[id].label).toBe(spec.label);
      expect(messages.ko.types[id].roles).toEqual(spec.roles === null || spec.roles === "free" ? null : spec.roles);
      for (const s of VARIANT_SECTION_KEYS) {
        const { category, title } = RELATION_COPY[id][s];
        expect(messages.ko.sections[id][s], `${id}.${s}`).toEqual({ category, title });
      }
    }
  });

  it("관계 종류·배지는 relationship.ts 의 라벨", async () => {
    const { RELATION_LABELS, BADGE_LABELS } = await import("@/lib/saju-core");
    expect(messages.ko.kinds).toEqual(RELATION_LABELS);
    expect(messages.ko.badges).toEqual(BADGE_LABELS);
  });
});
