import { test, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({ usePathname: () => "/ko/home" }));

import { ExploreGrid } from "./ExploreGrid";
import { featurePriceLabel } from "../../_lib/catalog";
import { t } from "@/i18n/messages/home";

const m = t("ko").explore;

function card(html: string, title: string): string {
  // 카드 하나만 잘라낸다 — 제목 앞의 배지 줄부터 다음 카드 직전까지.
  const start = html.lastIndexOf("<a ", html.indexOf(`>${title}<`));
  const end = html.indexOf("</a>", start);
  return html.slice(start, end);
}

test("리포트·관계 지도만 빼고 전부 이용권 한 장 값이 붙는다", () => {
  const html = renderToStaticMarkup(
    <ExploreGrid reportHref="/report" consultHref="/consult" />,
  );
  const paid = featurePriceLabel("ko", "consultation");
  expect(paid).toBe("1,000원");

  expect(card(html, m.flow.title)).toContain(`>${paid}<`);
  expect(card(html, m.consult.title)).toContain(`>${paid}<`);
  expect(card(html, m.match.title)).toContain(`>${paid}<`);
});

test("리포트는 일부 무료, 관계 지도는 무료로 적는다", () => {
  const html = renderToStaticMarkup(
    <ExploreGrid reportHref="/report" consultHref="/consult" />,
  );
  expect(card(html, m.report.title)).toContain(
    `>${m.partlyFree(featurePriceLabel("ko", "full_report"))}<`,
  );
  expect(card(html, m.map.title)).toContain(`>${m.free}<`);
  expect(card(html, m.map.title)).not.toContain("원");
});

test("문구는 사전에서 온다 — ko 화면 그대로", () => {
  const html = renderToStaticMarkup(
    <ExploreGrid reportHref="/report" consultHref="/consult" />,
  );
  expect(html).toContain(">리포트 보기 →<");
  expect(t("en").explore.map.title).not.toMatch(/\p{Script=Hangul}/u);
});
