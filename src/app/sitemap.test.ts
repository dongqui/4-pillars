import { describe, it, expect } from "vitest";
import sitemap from "./sitemap";
import robots from "./robots";
import { SITE_URL } from "@/lib/site";

describe("sitemap", () => {
  const entries = sitemap();

  it("공개 페이지 다섯 × 네 언어", () => {
    expect(entries).toHaveLength(20);
    for (const e of entries) expect(e.url.startsWith(SITE_URL)).toBe(true);
    expect(entries.map((e) => e.url)).toContain(`${SITE_URL}/ja/terms`);
    expect(entries.map((e) => e.url)).toContain(`${SITE_URL}/zh`);
  });

  it("항목마다 네 언어와 x-default 대체 URL 을 싣는다", () => {
    for (const e of entries) {
      expect(Object.keys(e.alternates?.languages ?? {}).sort()).toEqual(["en", "ja", "ko", "x-default", "zh-Hans"]);
    }
  });
});

describe("robots", () => {
  const r = robots();
  const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
  const disallow = ([] as string[]).concat(rule.disallow ?? []);

  it("api 와 로그인 뒤 화면을 막는다", () => {
    expect(disallow).toContain("/api/");
    for (const p of ["/ja/home", "/ko/report", "/en/checkout", "/zh/consult", "/ja/login", "/ko/funnel"]) {
      expect(disallow, p).toContain(p);
    }
  });

  it("공개 페이지는 막지 않고 사이트맵 주소를 적는다", () => {
    for (const p of ["/ja/terms", "/ja", "/en/refund"]) expect(disallow).not.toContain(p);
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("robots — 라우트 목록과 어긋나지 않는다", () => {
  it("[locale] 아래 라우트 폴더는 전부 비공개 목록에 있다 (공개는 랜딩과 (legal) 뿐)", async () => {
    const { readdirSync } = await import("node:fs");
    const { PRIVATE_SEGMENTS } = await import("./robots");
    const routes = readdirSync("src/app/[locale]", { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("_") && !d.name.startsWith("("))
      .map((d) => d.name)
      .sort();
    expect(routes).toEqual([...PRIVATE_SEGMENTS].sort());
  });
});
