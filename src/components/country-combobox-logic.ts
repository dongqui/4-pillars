import type { Locale } from "@/i18n/locales";
import type { CountryEntry } from "@/lib/countries";

/**
 * 검색어가 이름에 얼마나 꼭 맞는가. 0 = 이름·영어명·코드와 정확히 같음, 1 = 앞부분, 2 = 가운데 어딘가.
 * 이름을 다 치고 Enter 하면 그 나라여야 한다 — 이름순만 따르면 "guinea" 에 Equatorial Guinea 가,
 * "几内亚" 에 巴布亚新几内亚 가 먼저 와서 엉뚱한 나라(와 타임존)가 저장된다.
 */
function matchRank(c: CountryEntry, query: string, locale: Locale): number {
  const own = c.label[locale].toLowerCase();
  const en = c.label.en.toLowerCase();
  if (own === query || en === query || c.code.toLowerCase() === query) return 0;
  if (own.startsWith(query) || en.startsWith(query)) return 1;
  return 2;
}

/**
 * 검색은 화면 언어 이름·영어 이름에 부분 일치, 코드에 완전 일치. 빈 검색어면 전부.
 * 결과는 꼭 맞는 순(matchRank), 같은 등급 안에서는 화면 언어 이름순 — listCountries() 는
 * 한국어순으로 캐시되어 있어서, ja·zh·en 화면의 순서는 여기서 그 언어의 대조 규칙으로 다시 세운다.
 */
export function filterCountries(list: CountryEntry[], q: string, locale: Locale): CountryEntry[] {
  const query = q.trim().toLowerCase();
  const hit =
    query === ""
      ? list
      : list.filter(
          (c) =>
            c.label[locale].toLowerCase().includes(query) ||
            c.label.en.toLowerCase().includes(query) ||
            c.code.toLowerCase() === query,
        );
  return [...hit].sort(
    (a, b) =>
      matchRank(a, query, locale) - matchRank(b, query, locale) ||
      a.label[locale].localeCompare(b.label[locale], locale),
  );
}

/**
 * Enter 로 고를 나라. 검색어가 있을 때만 첫 결과 — 콤보박스를 열면 인풋에 포커스가 가므로
 * "열고 Enter" 만으로 목록 첫 나라(가나)가 골라지면 안 된다.
 */
export function enterPick(q: string, filtered: { code: string }[]): string | null {
  if (q.trim() === "") return null;
  return filtered[0]?.code ?? null;
}
