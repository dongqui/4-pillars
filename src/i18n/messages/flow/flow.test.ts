import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("flow 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("기간 문구는 연·월 표기와 시기(초·중순·말)를 받아 어순을 언어가 정한다", () => {
    expect(t("ko").period("2027년 2월", "초", "2028년 2월", "초")).toBe("2027년 2월 초부터 2028년 2월 초까지");
    expect(t("en").period("February 2027", "early", "February 2028", "early")).toBe(
      "early February 2027 to early February 2028",
    );
  });

  it("달 이름은 언어별", () => {
    expect(t("ko").monthName(3)).toBe("3월");
    expect(t("en").monthName(3)).toBe("March");
  });
});

describe("flow 사전 — 칩 길이", () => {
  it("상황 칩 라벨은 어느 언어든 20자 이하 — 칩 한 줄의 폭 예산(스펙 §1: 칩은 ko 의 1.0배 목표)", () => {
    for (const l of ["ko", "ja", "en", "zh"] as const) {
      const m = t(l);
      const labels = [...Object.values(m.career), ...Object.values(m.relationship), ...Object.values(m.concern)];
      const long = labels.filter((s) => s.length > 20);
      expect(long, l).toEqual([]);
    }
  });
});
