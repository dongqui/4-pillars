import { t as common } from "@/i18n/messages/common";
import { describe, it, expect } from "vitest";
import { synastryLabel } from "@/lib/saju-core/synastry";
import { expectParity } from "../parity";
import { messages, t } from "./index";

const KINDS = ["생아", "비아", "아생", "아극", "극아"] as const;
const BADGES = ["육합", "충", "동일일주"] as const;

describe("match 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("히어로 단계 한 줄 — ko 는 엔진 synastryLabel 과 전 조합에서 같다 (리터럴 복사의 대조)", () => {
    const m = t("ko").hero;
    for (const kind of KINDS) {
      expect(m.label(null, m.kind[kind])).toBe(synastryLabel({ kind, badges: [], label: "" }));
      for (const badge of BADGES) {
        expect(m.label(m.badgePrefix[badge], m.kind[kind]), `${kind}+${badge}`).toBe(
          synastryLabel({ kind, badges: [badge], label: "" }),
        );
      }
    }
  });

  it("보간 함수", () => {
    const m = t("ko");
    expect(m.relation.swap("김동진", "부모")).toBe("김동진이 부모 · 바꾸기 ↔");
    expect(m.relation.roleOf("김동진")).toBe("김동진은");
    expect(common("ko").date.monthDay(8, 18)).toBe("8월 18일");
    expect(m.past.count(3)).toBe("3건");
    expect(m.select.unsaved("1990년 4월 5일 · 오전 7:20")).toBe("1990년 4월 5일 · 오전 7:20 · 저장 안 함");
    expect(m.hero.customPair("멘토", "멘티")).toBe("멘토 - 멘티");
    expect(m.past.customBadge("멘토", "멘티")).toBe("멘토-멘티");
    expect(t("en").past.pair("A", "B")).toBe("A × B");
  });
});

describe("match 번역 품질 가드", () => {
  it("en 히어로 단계 한 줄은 <h1> 이라 대문자로 시작한다 — 접두어가 있으면 접두어가 문장을 연다", () => {
    const m = t("en").hero;
    for (const kind of KINDS) {
      expect(m.label(null, m.kind[kind])).toMatch(/^[A-Z]/);
      expect(m.label(m.badgePrefix["육합"], m.kind[kind])).toMatch(/^Interlocking,/);
      expect(m.label(m.badgePrefix["육합"], m.kind[kind])).not.toMatch(/, [A-Z]/);
    }
  });

  it("ja·zh 에 내부 용어·오독되는 표현이 없다 (리뷰에서 잡힌 것)", () => {
    const flat = (o: unknown): string =>
      typeof o === "string" ? o : typeof o === "function" ? o.toString() : Object.values(o as object).map(flat).join("\n");
    const ja = flat(t("ja"));
    const zh = flat(t("zh"));
    for (const bad of ["ファネル", "開き直", "どなた"]) expect(ja, bad).not.toContain(bad);
    for (const bad of ["相冲地", "相合地", "如镜般的一对"]) expect(zh, bad).not.toContain(bad);
  });
});
