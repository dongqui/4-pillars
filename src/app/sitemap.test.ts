import { describe, it, expect, vi } from "vitest";

// 언어 스위치(i18n/closed.ts)를 테스트가 쥔다. 기본은 전부 연 상태다.
const closed = vi.hoisted(() => ({ list: [] as string[] }));
vi.mock("@/i18n/closed", () => ({ closedLocales: () => closed.list }));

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

  it("막는 규칙이 공개 주소의 접두사가 아니다 — Disallow 는 접두사로 걸린다", () => {
    const open = [
      ...sitemap().map((e) => new URL(e.url).pathname),
      // 공유 지도: 로그인 없이 열리고 페이지가 스스로 noindex 를 단다. 크롤이 막히면 그 noindex 를 못 읽는다.
      "/ko/map/abc123",
      "/ja/map/abc123",
    ];
    for (const path of open) {
      expect(disallow.filter((d) => path.startsWith(d)), path).toEqual([]);
    }
  });

  it("공개 페이지는 막지 않고 사이트맵 주소를 적는다", () => {
    for (const p of ["/ja/terms", "/ja", "/en/refund"]) expect(disallow).not.toContain(p);
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("robots — 라우트 목록과 어긋나지 않는다", () => {
  it("[locale] 아래 라우트 폴더는 전부 '막는다' 또는 '페이지가 직접 noindex' 중 하나로 분류돼 있다", async () => {
    const { readdirSync } = await import("node:fs");
    const { PRIVATE_SEGMENTS, SELF_GOVERNED } = await import("./robots");
    const routes = readdirSync("src/app/[locale]", { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("_") && !d.name.startsWith("("))
      .map((d) => d.name)
      .sort();
    expect(routes).toEqual([...PRIVATE_SEGMENTS, ...SELF_GOVERNED].sort());
  });
});

describe("sitemap — zh 를 닫았을 때", () => {
  it("공개 페이지 다섯 × 세 언어, zh 주소도 zh 대체 URL 도 없다", () => {
    closed.list = ["zh"];
    try {
      const entries = sitemap();
      expect(entries).toHaveLength(15);
      expect(entries.map((e) => e.url).filter((u) => u.includes("/zh"))).toEqual([]);
      for (const e of entries) {
        expect(Object.keys(e.alternates?.languages ?? {}).sort()).toEqual(["en", "ja", "ko", "x-default"]);
      }
    } finally {
      closed.list = [];
    }
  });
});
