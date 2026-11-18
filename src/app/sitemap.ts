import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/locales";
import { PUBLIC_PATHS, alternatesFor } from "@/i18n/seo";

/**
 * 공개 페이지 × 네 언어. 항목마다 같은 자리의 다른 언어 주소를 싣는다 —
 * 검색 엔진이 /ja/terms 와 /ko/terms 를 같은 문서의 언어판으로 묶는다.
 * 주소 목록은 `PUBLIC_PATHS` 하나가 소유한다(페이지의 대체 URL 과 같은 출처).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.flatMap((path) =>
    LOCALES.map((locale) => {
      const { canonical, languages } = alternatesFor(locale, path);
      return { url: canonical, alternates: { languages } };
    }),
  );
}
