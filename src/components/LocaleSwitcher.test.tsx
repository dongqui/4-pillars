import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// 언어 스위치(i18n/closed.ts)를 테스트가 쥔다. 기본은 전부 연 상태다.
const closed = vi.hoisted(() => ({ list: [] as string[] }));
vi.mock("@/i18n/closed", () => ({ closedLocales: () => closed.list }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/ja/report",
  useSearchParams: () => new URLSearchParams("profile=3"),
}));

import { LocaleSwitcher } from "./LocaleSwitcher";

describe("LocaleSwitcher", () => {
  const html = renderToStaticMarkup(<LocaleSwitcher />);

  it("네 언어 링크가 현재 경로·쿼리를 유지한 채 접두사만 바꾼다", () => {
    expect(html).toContain('href="/ko/report?profile=3"');
    expect(html).toContain('href="/en/report?profile=3"');
    expect(html).toContain('href="/zh/report?profile=3"');
    expect(html).toContain('href="/ja/report?profile=3"');
  });

  it("각 언어 이름을 그 언어로 쓰고 현재 언어에 aria-current", () => {
    expect(html).toContain("日本語");
    expect(html).toContain("简体中文");
    expect(html).toMatch(/<a[^>]*aria-current="true"[^>]*>日本語<\/a>/);
    expect(html).toContain('aria-label="言語"');
  });
});

describe("LocaleSwitcher — zh 를 닫았을 때", () => {
  it("zh 링크가 빠지고 나머지 셋은 그대로다", () => {
    closed.list = ["zh"];
    try {
      const html = renderToStaticMarkup(<LocaleSwitcher />);
      expect(html).not.toContain("/zh/");
      expect(html).not.toContain("简体中文");
      for (const l of ["ko", "ja", "en"]) expect(html).toContain(`href="/${l}/report?profile=3"`);
    } finally {
      closed.list = [];
    }
  });
});
