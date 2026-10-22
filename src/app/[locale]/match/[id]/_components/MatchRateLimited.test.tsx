import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { t } from "@/i18n/messages/match";
import { MatchRateLimited } from "./MatchRateLimited";

test("role=alert 안에 ko 문구", () => {
  const html = renderToStaticMarkup(<MatchRateLimited locale="ko" />);
  expect(html).toContain('role="alert"');
  expect(html).toContain(t("ko").rateLimited.title);
});

test("en 으로 그리면 사전이 실제로 갈린다 — 한국어 제목이 없다", () => {
  const html = renderToStaticMarkup(<MatchRateLimited locale="en" />);
  expect(html).toContain(t("en").rateLimited.title);
  expect(html).not.toContain(t("ko").rateLimited.title);
});
