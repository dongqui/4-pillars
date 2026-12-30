import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/locales";
import { SITE_URL } from "@/lib/site";

/**
 * 검색에 내놓지 않는 화면(접두사 없는 첫 경로 조각). 로그인 뒤에만 뜻이 있거나(home·report…)
 * 개인 입력 흐름(funnel)·로그인 문이라 검색 결과에 걸려 봐야 로그인 화면으로 튕긴다.
 * 새 라우트를 더할 때 공개 페이지가 아니면 여기에 넣는다.
 * 닫아 둔 언어(i18n/closed.ts)의 주소도 그대로 막는다 — 다시 열 때 손댈 곳이 없게.
 *
 * Disallow 는 **접두사** 로 걸린다 — `/ko/map` 을 막으면 `/ko/map/<공유 주소>` 도 막힌다.
 * 그래서 로그인 없이 열리는 하위 경로가 있는 조각은 여기 넣지 않는다(`SELF_GOVERNED`).
 */
export const PRIVATE_SEGMENTS = [
  "home",
  "report",
  "reveal",
  "checkout",
  "consult",
  "flow",
  "match",
  "funnel",
  "login",
] as const;

/**
 * robots.txt 로 막지 않고 **페이지가 직접 `noindex` 를 다는** 조각.
 * `map`: 공유 지도(`/map/<share>`)는 로그인 없이 열리고 스스로 noindex 다. 크롤을 막으면 검색 엔진이
 * 그 noindex 를 읽지 못해 주소만으로 색인될 수 있고, 링크 미리보기 수집기도 제목을 못 읽는다.
 */
export const SELF_GOVERNED = ["map"] as const;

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
