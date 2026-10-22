import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/ko/flow" }));

import { SituationSheet } from "./SituationSheet";
import { t } from "@/i18n/messages/flow";
import type { YearRelation } from "@/lib/flows/context";

const m = t("ko");

const option = (tag: YearRelation) =>
  ({ year: 2025, tag, range: "2025년 2월 3일 – 2026년 2월 4일", age: 32, owned: false, flowId: null }) as never;

const render = (tag: YearRelation) =>
  renderToStaticMarkup(
    <SituationSheet name="동진" option={option(tag)} busy={false} failure={null} onSubmit={() => {}} onClose={() => {}} />,
  );

describe("SituationSheet", () => {
  it("칩 3줄과 안내 줄 — 라벨은 flow 사전에서", () => {
    const html = render("present");
    for (const s of [
      m.situation.career, m.situation.relationship, m.situation.concern,
      m.career.home_care, m.relationship.crushing, m.concern.relationships, m.situation.privacy,
    ])
      expect(html).toContain(s);
    expect(html).toContain("가사 · 돌봄");
  });

  it("지난 해 문구", () => {
    expect(render("past")).toContain(m.situation.subPast);
    expect(render("present")).toContain(m.situation.subNow);
  });

  it("처음엔 버튼이 잠겨 있다", () => {
    expect(render("present")).toMatch(new RegExp(`${m.situation.submit}</button>`));
    expect(render("present")).toMatch(new RegExp(`<button[^>]*disabled=""[^>]*>${m.situation.submit}`));
  });
});
