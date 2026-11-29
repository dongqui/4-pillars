import { test, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({ usePathname: () => "/ko/home" }));

// 관계 지도는 지금 꺼져 있다(lib/maps/enabled.ts). 켠 상태의 동작을 계속 지키려고 여기서는 켠다.
const mapEnabled = vi.hoisted(() => ({ on: true }));
vi.mock("@/lib/maps/enabled", () => ({ isMapEnabled: () => mapEnabled.on }));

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

test("관계 지도가 꺼져 있으면 카드가 없다 — 나머지 넷은 그대로", () => {
  mapEnabled.on = false;
  try {
    const html = renderToStaticMarkup(
      <ExploreGrid reportHref="/report" consultHref="/consult" />,
    );
    expect(html).not.toContain('href="/ko/map"');
    expect(html).not.toContain(`>${m.map.title}<`);
    expect(html.match(/<a /g)).toHaveLength(4);
  } finally {
    mapEnabled.on = true;
  }
});

test("문구는 사전에서 온다 — ko 화면 그대로", () => {
  const html = renderToStaticMarkup(
    <ExploreGrid reportHref="/report" consultHref="/consult" />,
  );
  expect(html).toContain(">리포트 보기 →<");
  expect(t("en").explore.map.title).not.toMatch(/\p{Script=Hangul}/u);
});
