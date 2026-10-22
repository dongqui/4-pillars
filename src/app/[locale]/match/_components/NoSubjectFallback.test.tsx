import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { t } from "@/i18n/messages/match";
import { NoSubjectFallback } from "./NoSubjectFallback";

test("ko 문구와 퍼널 링크", () => {
  const html = renderToStaticMarkup(<NoSubjectFallback locale="ko" />);
  expect(html).toContain(t("ko").noSubject.title);
  expect(html).toContain('href="/ko/funnel?step=name"');
});

test("ja 로 그리면 사전이 실제로 갈린다 — 한국어 제목이 없다", () => {
  const html = renderToStaticMarkup(<NoSubjectFallback locale="ja" />);
  expect(html).toContain(t("ja").noSubject.cta);
  expect(html).not.toContain(t("ko").noSubject.title);
});
