import { SITE_URL } from "@/lib/site";
import { DEFAULT_LOCALE, type Locale } from "./locales";
import { openLocales } from "./open";
import { localePath } from "./path";

/**
 * 언어 → hreflang 값. zh 는 간체라 `zh-Hans` 다 — 번체(`zh-Hant`)를 나중에 더할 자리를 남긴다
 * (로드맵: "번체는 뒤에 사전 한 벌 추가").
 */
export const HREFLANG: Record<Locale, string> = { ko: "ko", ja: "ja", en: "en", zh: "zh-Hans" };

/**
 * 검색에 내놓는 공개 페이지(접두사 없는 경로). 사이트맵과 페이지별 대체 URL 이 이 목록을 쓴다.
 * 로그인 뒤 화면과 퍼널은 넣지 않는다 — robots 가 막는다.
 */
export const PUBLIC_PATHS = ["/", "/terms", "/privacy", "/refund", "/business"] as const;

const absolute = (locale: Locale, path: string): string => `${SITE_URL}${localePath(locale, path)}`;

/**
 * 한 페이지의 canonical 과 언어별 대체 URL. `path` 는 접두사 없는 경로(`"/"`, `"/terms"`).
 *
 * 레이아웃이 아니라 **페이지**의 generateMetadata 에서 부른다 — 레이아웃에 두면 모든 페이지가
 * 같은 URL 을 자기 대체 URL 로 주장한다(P1 스펙 §메타).
 * `x-default` 는 기본 언어(ko)다. 닫아 둔 언어(closed.ts)는 싣지 않는다 — 그 주소는 리디렉트된다.
 */
export function alternatesFor(
  locale: Locale,
  path: string,
): { canonical: string; languages: Record<string, string> } {
  const languages: Record<string, string> = {};
  for (const l of openLocales()) languages[HREFLANG[l]] = absolute(l, path);
  languages["x-default"] = absolute(DEFAULT_LOCALE, path);
  return { canonical: absolute(locale, path), languages };
}
