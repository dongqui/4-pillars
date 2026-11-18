import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/locales";
import { SITE_URL } from "@/lib/site";

/**
 * 검색에 내놓지 않는 화면(접두사 없는 첫 경로 조각). 로그인 뒤에만 뜻이 있거나(home·report…)
 * 개인 입력 흐름(funnel)·로그인 문이라 검색 결과에 걸려 봐야 로그인 화면으로 튕긴다.
 * 새 라우트를 더할 때 공개 페이지가 아니면 여기에 넣는다.
 */
export const PRIVATE_SEGMENTS = [
  "home",
  "report",
  "reveal",
  "checkout",
  "consult",
  "flow",
  "match",
  "map",
  "funnel",
  "login",
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", ...LOCALES.flatMap((l) => PRIVATE_SEGMENTS.map((s) => `/${l}/${s}`))],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
