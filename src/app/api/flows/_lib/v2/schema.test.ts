import { describe, expect, it } from "vitest";
import { flowReportToolSchema, flowReportV2Schema } from "./schema";
import { makeValidFlowReportFixture } from "./__fixtures__/reports";

const ok = () => makeValidFlowReportFixture();
describe("flowReportV2Schema", () => {
  it("fixture 통과", () => expect(flowReportV2Schema("ko").safeParse(ok()).success).toBe(true));
  it("공백은 trim 뒤 길이를 잰다", () => {
    const r = ok(); r.sections.overview.headline = "   " + "가".repeat(15) + "   ";
    expect(flowReportV2Schema("ko").safeParse(r).success).toBe(true);
    r.sections.overview.headline = "가".repeat(14);
    expect(flowReportV2Schema("ko").safeParse(r).success).toBe(false);
  });
  it("months 는 12개·오름차순·유일", () => {
    const r = ok(); r.sections.months.items[3].monthIndex = 5;
    expect(flowReportV2Schema("ko").safeParse(r).success).toBe(false);
  });
  it("basisRefs 중복·monthLinks 달 중복·sourceKeys 중복 거부", () => {
    const a = ok(); a.sections.overview.basisRefs = [a.sections.overview.basisRefs[0], a.sections.overview.basisRefs[0]];
    expect(flowReportV2Schema("ko").safeParse(a).success).toBe(false);
    const b = ok(); b.sections.career.monthLinks = [{ monthIndex: 3, note: "x" }, { monthIndex: 3, note: "y" }];
    expect(flowReportV2Schema("ko").safeParse(b).success).toBe(false);
    const c = ok(); c.sections.closing.items[0].sourceKeys = ["career", "career"];
    expect(flowReportV2Schema("ko").safeParse(c).success).toBe(false);
  });
  it("basisRefs 항목은 64자를 넘으면 거부 — 모델 자유 텍스트가 validation_errors 에 실리지 못하게", () => {
    const r = ok();
    r.sections.overview.basisRefs = ["가".repeat(65)];
    expect(flowReportV2Schema("ko").safeParse(r).success).toBe(false);
  });
  it("closing 은 3개, sourceKeys 에 closing 불가, 추가 필드 거부", () => {
    const a = ok(); a.sections.closing.items.pop();
    expect(flowReportV2Schema("ko").safeParse(a).success).toBe(false);
    const b = ok() as unknown as { sections: { closing: { items: { sourceKeys: string[] }[] } } };
    b.sections.closing.items[0].sourceKeys = ["closing"];
    expect(flowReportV2Schema("ko").safeParse(b).success).toBe(false);
    const c = { ...ok(), extra: 1 };
    expect(flowReportV2Schema("ko").safeParse(c).success).toBe(false);
  });
});
describe("flowReportToolSchema", () => {
  it("$schema 가 없고 object 다", () => {
    const s = flowReportToolSchema("ko");
    expect(s.$schema).toBeUndefined();
    expect(s.type).toBe("object");
  });
});

describe("언어 배율", () => {
  // 한 호출이 일곱 섹션·열두 달을 한 번에 내므로, 한 필드의 길이 때문에 리포트 전체가
  // 버려진다. 하한은 1 미만 배율(zh)만 내리고 상한은 배율대로 올린다(스펙 §4).
  it("zh 는 headline 11자를 받고 en 은 15자를 받는다 — 하한은 안 오른다", () => {
    const zh = ok(); zh.sections.overview.headline = "字".repeat(11);
    expect(flowReportV2Schema("zh").safeParse(zh).success).toBe(true);
    zh.sections.overview.headline = "字".repeat(10);
    expect(flowReportV2Schema("zh").safeParse(zh).success).toBe(false);
    const en = ok(); en.sections.overview.headline = "a".repeat(15);
    expect(flowReportV2Schema("en").safeParse(en).success).toBe(true);
  });
  it("en 은 headline 80자를 받고 ko 는 거부한다", () => {
    const r = ok(); r.sections.overview.headline = "a".repeat(80);
    expect(flowReportV2Schema("en").safeParse(r).success).toBe(true);
    expect(flowReportV2Schema("ko").safeParse(r).success).toBe(false);
  });
  it("closing 제목은 제목 배율(en 2.2)이다 — 66자 통과, 67자 거부", () => {
    const r = ok(); r.sections.closing.items[0].title = "a".repeat(66);
    expect(flowReportV2Schema("en").safeParse(r).success).toBe(true);
    r.sections.closing.items[0].title = "a".repeat(67);
    expect(flowReportV2Schema("en").safeParse(r).success).toBe(false);
  });
});
