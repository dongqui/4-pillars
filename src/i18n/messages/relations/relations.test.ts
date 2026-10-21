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
});
