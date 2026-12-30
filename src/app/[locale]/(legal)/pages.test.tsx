import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SITE_URL } from "@/lib/site";

// 언어를 전부 연 상태로 본다 — 닫았을 때 빠지는 것은 i18n/seo.test.ts 가 본다.
vi.mock("@/i18n/closed", () => ({ closedLocales: () => [] }));

import TermsPage, { generateMetadata as termsMeta } from "./terms/page";
import PrivacyPage, { generateMetadata as privacyMeta } from "./privacy/page";
import RefundPage, { generateMetadata as refundMeta } from "./refund/page";
import BusinessPage, { generateMetadata as businessMeta } from "./business/page";

const props = (locale: string) => ({ params: Promise.resolve({ locale }) });

const PAGES = [
  ["/terms", TermsPage, termsMeta],
  ["/privacy", PrivacyPage, privacyMeta],
  ["/refund", RefundPage, refundMeta],
  ["/business", BusinessPage, businessMeta],
] as const;

describe("법률 페이지", () => {
  it("ko — 탭 제목과 설명이 지금 화면 그대로", async () => {
    expect((await termsMeta(props("ko"))).title).toBe("이용약관 | 프로젝트 사주");
    expect((await privacyMeta(props("ko"))).title).toBe("개인정보처리방침 | 프로젝트 사주");
    expect((await businessMeta(props("ko"))).title).toBe("사업자정보 | 프로젝트 사주");
    expect((await termsMeta(props("ko"))).description).toBe("프로젝트 사주 서비스 이용약관");
  });

  it("언어마다 그 언어의 문서를 그린다", async () => {
    const ja = renderToStaticMarkup(await TermsPage(props("ja")));
    expect(ja).toContain("利用規約");
    expect(ja).toContain("最終改定日: 2026-11-18");
    expect(ja).not.toMatch(/\p{Script=Hangul}/u);
    expect(renderToStaticMarkup(await RefundPage(props("en")))).toContain("Refund Policy");
    expect(renderToStaticMarkup(await BusinessPage(props("zh")))).toContain("经营者信息");
  });

  it("번역본만 머리에 한국어 본 우선 안내를 단다", async () => {
    expect(renderToStaticMarkup(await TermsPage(props("en")))).toContain("the Korean version prevails");
    const ko = renderToStaticMarkup(await TermsPage(props("ko")));
    expect(ko).toContain("최종 개정일: 2026-11-18");
    expect(ko).not.toContain("우선");
  });

  it("일본어 特定商取引法 표기는 번역본이 아니라 안내를 달지 않는다 — en·zh 사업자정보는 번역본이라 단다", async () => {
    const ja = renderToStaticMarkup(await BusinessPage(props("ja")));
    expect(ja).toContain("特定商取引法に基づく表記");
    expect(ja).not.toContain("韓国語版");
    expect(renderToStaticMarkup(await BusinessPage(props("en")))).toContain("the Korean version prevails");
    expect(renderToStaticMarkup(await TermsPage(props("ja")))).toContain("韓国語版");
  });

  it("문서 아래에 네 문서로 가는 링크가 그 언어 접두사로 있다", async () => {
    const h = renderToStaticMarkup(await PrivacyPage(props("ja")));
    for (const p of ["/ja/terms", "/ja/privacy", "/ja/refund", "/ja/business"]) expect(h).toContain(`href="${p}"`);
  });

  it("페이지마다 자기 자리의 canonical 과 언어별 대체 URL 을 낸다", async () => {
    for (const [path, , meta] of PAGES) {
      const m = await meta(props("ja"));
      expect(m.alternates?.canonical, path).toBe(`${SITE_URL}/ja${path}`);
      expect(m.alternates?.languages, path).toMatchObject({
        ko: `${SITE_URL}/ko${path}`,
        "zh-Hans": `${SITE_URL}/zh${path}`,
        "x-default": `${SITE_URL}/ko${path}`,
      });
    }
  });

  it("지원하지 않는 언어는 404 — 다른 오류가 아니라 notFound 다", async () => {
    // notFound() 가 던지는 오류는 digest 에 404 를 싣는다. 가드가 빠져 TypeError 로 죽는 것과 구분한다.
    const notFound = { digest: expect.stringContaining("404") };
    for (const [, Page, meta] of PAGES) {
      await expect(Page(props("xx"))).rejects.toMatchObject(notFound);
      await expect(meta(props("xx"))).rejects.toMatchObject(notFound);
    }
  });
});
