import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FlowBodyV2 } from "./FlowBodyV2";
import { toPublicFlowReportV2 } from "@/app/api/flows/_lib/v2/presentation";
import { makeEvidenceFixture, makeValidFlowReportFixture } from "@/app/api/flows/_lib/v2/__fixtures__/reports";
import { analyze } from "@/lib/saju-core";
import { flowMonths } from "@/app/api/flows/_lib/pivots";
import { t } from "@/i18n/messages/flow";

const a = analyze({ year: 1993, month: 4, day: 12, hour: 9, minute: 20, gender: "male", calendar: "solar" });
const months = flowMonths(a, 2027);
const report = toPublicFlowReportV2(makeValidFlowReportFixture(makeEvidenceFixture(2027)), { careerTitle: "학업운", reference: "selected_year_start" });
const html = renderToStaticMarkup(<FlowBodyV2 locale="ko" report={report} months={months} currentIndex={null} profileId="11" />);
const ko = t("ko").v2;

describe("FlowBodyV2", () => {
  it("7섹션이 번호 순서로 — 제목은 flow 사전, 02 는 careerTitle", () => {
    const titles = [
      `01 · ${ko.sections.overview}`, "02 · 학업운", `03 · ${ko.sections.money}`, `04 · ${ko.sections.romance}`,
      `05 · ${ko.sections.relationships}`, `06 · ${ko.sections.months}`, `07 · ${ko.sections.closing}`,
    ];
    expect(titles[0]).toBe("01 · 총운");
    const idx = titles.map((s) => html.indexOf(s));
    expect(idx.every((i) => i >= 0)).toBe(true);
    expect([...idx].sort((x, y) => x - y)).toEqual(idx);
  });
  it("월 앵커·CTA·정보 기준·면책", () => {
    expect(html).toContain('id="month-01"');
    expect(html).toContain('href="/ko/consult?profile=11"');
    expect(html).toContain('href="/ko/match"');
    expect(html).toContain('href="/ko/map"');
    expect(html).toContain(ko.reference.selected_year_start);
    expect(html).toContain(ko.disclaimer);
    expect(html).toContain("사주를 바탕으로 한 해석이에요");
  });
  it("변곡점이 없으면 중립 문구", () => {
    const none = months.map((m) => ({ ...m, pivot: false }));
    expect(renderToStaticMarkup(<FlowBodyV2 locale="ko" report={report} months={none} currentIndex={null} profileId="11" />)).toContain(ko.noPivot);
  });
  it("다른 언어로 그리면 그 언어의 사전이 보인다", () => {
    const en = renderToStaticMarkup(<FlowBodyV2 locale="en" report={report} months={months} currentIndex={null} profileId="11" />);
    expect(en).toContain(`01 · ${t("en").v2.sections.overview}`);
    expect(en).toContain(t("en").v2.cta.romance);
    expect(en).not.toContain(ko.disclaimer);
  });
});
