import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// 언어 스위치(i18n/closed.ts)를 테스트가 쥔다. 기본은 전부 연 상태다.
const closed = vi.hoisted(() => ({ list: [] as string[] }));
vi.mock("@/i18n/closed", () => ({ closedLocales: () => closed.list }));

import { LOCALES } from "./locales";
import { HREFLANG, PUBLIC_PATHS, alternatesFor } from "./seo";
import { SITE_URL } from "@/lib/site";

describe("alternatesFor", () => {
  it("canonical 은 그 언어의 그 자리다", () => {
    expect(alternatesFor("ja", "/terms").canonical).toBe(`${SITE_URL}/ja/terms`);
    expect(alternatesFor("ja", "/").canonical).toBe(`${SITE_URL}/ja`);
  });

  // 레이아웃 수준 alternates 는 모든 페이지가 /ja 를 대체 URL 로 주장하게 된다(P1 스펙) —
  // 그래서 페이지마다 자기 경로로 낸다.
  it("languages 는 네 언어의 같은 자리와 x-default 다", () => {
    const { languages } = alternatesFor("ja", "/terms");
    expect(languages).toEqual({
      ko: `${SITE_URL}/ko/terms`,
      ja: `${SITE_URL}/ja/terms`,
      en: `${SITE_URL}/en/terms`,
      "zh-Hans": `${SITE_URL}/zh/terms`,
      "x-default": `${SITE_URL}/ko/terms`,
    });
  });

  it("zh 의 hreflang 은 zh-Hans 다 — 번체를 나중에 더할 자리를 남긴다", () => {
    expect(HREFLANG.zh).toBe("zh-Hans");
    for (const l of LOCALES) expect(HREFLANG[l].length).toBeGreaterThan(0);
  });

  it("공개 경로는 랜딩과 법률 문서 넷이다", () => {
    expect(PUBLIC_PATHS).toEqual(["/", "/terms", "/privacy", "/refund", "/business"]);
  });
});

describe("zh 를 닫았을 때", () => {
  beforeEach(() => {
    closed.list = ["zh"];
  });
  afterEach(() => {
    closed.list = [];
  });

  it("대체 URL 에서 zh 가 빠진다 — 리디렉트되는 주소를 언어판이라고 알리지 않는다", () => {
    expect(alternatesFor("ja", "/terms").languages).toEqual({
      ko: `${SITE_URL}/ko/terms`,
      ja: `${SITE_URL}/ja/terms`,
      en: `${SITE_URL}/en/terms`,
      "x-default": `${SITE_URL}/ko/terms`,
    });
  });
});
