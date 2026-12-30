import type { MetadataRoute } from "next";
import { openLocales } from "@/i18n/open";
import { PUBLIC_PATHS, alternatesFor } from "@/i18n/seo";

/**
 * 공개 페이지 × 열어 둔 언어(i18n/closed.ts 가 닫은 언어는 빠진다). 항목마다 같은 자리의 다른 언어 주소를 싣는다 —
 * 검색 엔진이 /ja/terms 와 /ko/terms 를 같은 문서의 언어판으로 묶는다.
 * 주소 목록은 `PUBLIC_PATHS` 하나가 소유한다(페이지의 대체 URL 과 같은 출처).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.flatMap((path) =>
    openLocales().map((locale) => {
      const { canonical, languages } = alternatesFor(locale, path);
      return { url: canonical, alternates: { languages } };
    }),
  );
}
