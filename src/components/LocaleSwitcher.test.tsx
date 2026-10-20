import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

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
