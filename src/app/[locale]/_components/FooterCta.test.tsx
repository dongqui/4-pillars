import { test, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { t } from "@/i18n/messages/common";
import { FooterCta } from "./FooterCta";

// 링크와 로고는 현재 언어를 URL 에서 읽는다(useLocale → usePathname). 테스트가 그 주소를 정한다.
const path = vi.hoisted(() => ({ value: "/ko" }));
vi.mock("next/navigation", () => ({ usePathname: () => path.value }));

/** 그 언어의 랜딩에 있는 것처럼 푸터를 그린다. */
function footer(l: "ko" | "ja" | "en" | "zh"): string {
  path.value = `/${l}`;
  return renderToStaticMarkup(<FooterCta locale={l} displayName={null} />);
}

test("법률 링크와 사업자정보를 노출한다", () => {
  const html = footer("ko");
  // 이용약관·개인정보처리방침은 링크로 유지
  expect(html).toContain('href="/ko/terms"');
  expect(html).toContain('href="/ko/privacy"');
  expect(html).toContain(t("ko").legal.privacy);
  // 사업자정보는 링크가 아니라 본문에 직접 노출
  expect(html).not.toContain('href="/ko/business"');
  expect(html).toContain("프로젝트엔");
  expect(html).toContain("432-33-01882");
  expect(html).toContain("projectn.contact@gmail.com");
});

test("전화번호는 우리가 직접 tel 링크로 건다 — 브라우저 자동 인식에 기대지 않는다", () => {
  const html = footer("ko");
  expect(html).toContain('href="tel:070-8095-3631"');
});

test("환불정책 링크는 네 언어 모두에 있다", () => {
  for (const l of ["ko", "ja", "en", "zh"] as const) {
    expect(footer(l), l).toContain(`href="/${l}/refund"`);
  }
});

test("한국어 밖에서는 사업자 표기가 로마자다 — 한글이 남지 않고, 사업자정보 페이지로 가는 링크가 있다", () => {
  for (const l of ["ja", "en", "zh"] as const) {
    const html = footer(l);
    expect(html, l).not.toMatch(/\p{Script=Hangul}/u);
    expect(html, l).toContain("Project N");
    expect(html, l).toContain("432-33-01882");
    expect(html, l).toContain('href="tel:+82-70-8095-3631"');
    expect(html, l).toContain(`href="/${l}/business"`);
  }
  expect(footer("ja")).toContain("特定商取引法に基づく表記");
});
