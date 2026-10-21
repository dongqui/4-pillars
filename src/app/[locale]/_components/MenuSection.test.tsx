import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { catalog } from "../_lib/catalog";
import { MenuSection } from "./MenuSection";

test("파는 것 전부와 가격이 한 화면에 있다", () => {
  const html = renderToStaticMarkup(<MenuSection locale="ko" />);
  for (const item of catalog("ko")) {
    expect(html).toContain(item.title);
    expect(html).toContain(`href="/ko${item.href}"`);
  }
  expect(html).toContain("1,000원");
});

test("무료 항목도 링크다 — 캐릭터는 퍼널로. 관계 지도는 랜딩에 없다", () => {
  const html = renderToStaticMarkup(<MenuSection locale="ko" />);
  expect(html).toContain('href="/ko/funnel?step=name"');
  expect(html).toContain("무료");
  expect(html).not.toContain('href="/ko/map"');
});
