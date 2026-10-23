import { describe, it, expect } from "vitest";
import { PAID_SECTION_KEYS, SECTION_KEYS, paidSectionHeadings, sectionHeading } from "@/app/api/saju/_lib/sections";
import { SECTIONS } from "@/app/api/saju/_lib/sections/registry";
import { DECISION_AXES, WORK_AXES } from "@/app/api/saju/_lib/sections/axes";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("report 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("ko 섹션 제목은 레지스트리의 heading 과 전 키에서 같다", () => {
    for (const k of SECTION_KEYS) expect(t("ko").headings[k]).toEqual(SECTIONS[k].heading);
  });

  it("sectionHeading 은 언어별 제목에 선언 순서 번호를 붙인다", () => {
    expect(sectionHeading("ko", "overview")).toEqual({ no: "01", ...SECTIONS.overview.heading });
    expect(sectionHeading("en", "overview").category).toBe(t("en").headings.overview.category);
    expect(sectionHeading("en", "overview").no).toBe("01");
  });

  it("잠긴 섹션 목록의 순서·개수는 PAID_SECTION_KEYS 와 같다 — 언어가 바뀌어도", () => {
    for (const l of ["ko", "ja"] as const) {
      expect(paidSectionHeadings(l).map((h) => h.no)).toEqual(PAID_SECTION_KEYS.map((k) => sectionHeading("ko", k).no));
      expect(paidSectionHeadings(l)).toHaveLength(PAID_SECTION_KEYS.length);
    }
  });

  it("히어로 한 줄과 원국 조각 함수", () => {
    const m = t("ko");
    expect(m.meta.birthLine({ calendar: "양력", date: "1990년 2월 20일", leap: false, time: "오전 4:30", dayPillar: "갑자일주" })).toBe(
      "양력 1990년 2월 20일 오전 4:30 · 갑자일주",
    );
    expect(m.meta.birthLine({ calendar: "음력", date: "1963년 4월 12일", leap: true, time: null, dayPillar: "갑자일주" })).toBe(
      "음력 1963년 4월 12일 윤달 · 갑자일주",
    );
    expect(m.chart.ageRange(5, 14)).toBe("5–14세");
    expect(m.chart.tagCount("비견", 2)).toBe("비견 ×2");
    expect(m.chart.dayMasterCell).toBe("일간 · 我");
  });
});

describe("축 라벨", () => {
  // 라벨의 소유자는 사전 하나다 — 프롬프트(ko)와 화면(그 언어)이 같은 객체를 읽는다(스펙 §3.4).
  it("ko 축 라벨은 레지스트리의 DECISION_AXES·WORK_AXES 와 같은 객체다", () => {
    expect(t("ko").axes.decisions).toBe(DECISION_AXES);
    expect(t("ko").axes.workStyle).toBe(WORK_AXES);
  });
  it("ja 축 라벨은 네 칸·다섯 칸이 다 있고 한글이 없다", () => {
    expect(Object.keys(t("ja").axes.decisions)).toEqual(Object.keys(DECISION_AXES));
    expect(Object.keys(t("ja").axes.workStyle)).toEqual(Object.keys(WORK_AXES));
    expect(JSON.stringify(t("ja").axes)).not.toMatch(/\p{Script=Hangul}/u);
  });
});
