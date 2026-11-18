# 시장 운영 (P6) 구현 계획

**Goal:** `/ja` `/en` `/zh` 의 로그인 공급자·법률 문서·사업자 표기·검색 노출을 그 시장에 맞춘다. ko 는 법률 문서의 Paddle 문장 말고 그대로.

**Spec:** `docs/superpowers/specs/2026-11-18-market-ops-design.md`

**실행:** 이 세션에서 순서대로(TDD), 끝에 새 리뷰어 한 번. 브랜치 `claude/market-ops-p6`(main 09236cd 기준). **머지는 P5 뒤.**

## Global Constraints

- 한글 주석·테스트명. 커밋 `feat(scope): 한국어 한 줄` + `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- `Record<Locale, …>` 로 네 언어를 강제한다. 마이그레이션 없음. 새 env 없음.
- `next/link` 직접 import 금지(`@/i18n/Link`), 경로는 `localePath`.
- 한글이 든 치환 스크립트는 scratchpad 의 `.py` 파일로(heredoc 금지).
- ko 화면 문구는 법률 문서의 Paddle 문장·개정일 말고 바뀌지 않는다.

## Task 1 — 사이트 주소와 대체 URL

- Create `src/lib/site.ts`: `export const SITE_URL = "https://www.project-saju.com"`.
- Create `src/i18n/seo.ts`(+test): `HREFLANG: Record<Locale, string>`, `alternatesFor(locale: Locale, path: string): { canonical: string; languages: Record<string, string> }`. `path` 는 접두사 없는 경로(`"/"`, `"/terms"`). languages 키: `ko, ja, en, zh-Hans, x-default`.
- Test: `alternatesFor("ja", "/terms")` → canonical `…/ja/terms`, `languages["zh-Hans"]` `…/zh/terms`, `x-default` `…/ko/terms`; `"/"` → `…/ja`.
- Commit `feat(seo): 사이트 주소와 언어별 대체 URL`.

## Task 2 — 사이트맵 · robots · 레이아웃 메타

- Create `src/app/sitemap.ts`, `src/app/robots.ts`(+tests `src/app/sitemap.test.ts`, `robots.test.ts`). `PUBLIC_PATHS = ["/", "/terms", "/privacy", "/refund", "/business"]` 는 `src/i18n/seo.ts` 가 소유.
- Modify `src/app/[locale]/layout.tsx` 의 `generateMetadata`: `metadataBase`, `openGraph`, `twitter`. alternates 는 넣지 않는다. 랜딩 `src/app/[locale]/page.tsx` 에 `generateMetadata` 로 `alternates: alternatesFor(locale, "/")`.
- Test: 사이트맵 20 항목·전부 SITE_URL 시작·항목마다 대체 5; robots 가 `/api/`·`/ja/home` 을 막고 `/ja/terms` 는 안 막는다(disallow 목록 단언).
- Commit `feat(seo): 사이트맵·robots·공유 메타`.

## Task 3 — 로그인 공급자 노출

- Create `src/lib/auth/exposure.ts`(+test): `LOGIN_PROVIDERS`, `loginProvidersFor(locale, env)`.
- Modify `src/app/[locale]/login/_components/providers.tsx`: `SocialProvider = ProviderId`(apple 제거), `PROVIDER_CONFIG` 에 지금 page.tsx 가 쓰는 kakao·google 아이콘/클래스가 **그대로** 나오게(ko 화면 불변). `page.tsx` 는 `loginProvidersFor(locale)` 를 돌며 `PROVIDER_CONFIG` 를 읽는다. `login` 사전 넷에서 `apple` 키 제거.
- Test: 표·env 필터·ko 순서; 로그인 사전 파리티 유지.
- Commit `feat(login): 언어별 로그인 공급자 노출`.

## Task 4 — 사업자 표기와 legal 사전

- Modify `src/lib/company.ts`: `COMPANY_INTL`, `companyFor(locale)`(+test).
- Create `src/i18n/messages/legal/{ko,ja,en,zh,index}.ts`(+`legal.test.ts`): `updated: (date) => string`, `translationNote`(ko 는 `null`), `docs: { terms|privacy|refund|business: { title, description } }`, `business.rows` 라벨, `footer: { refund, business }`.
- Modify `FooterCta.tsx`: `companyFor(locale)`, 환불정책·사업자정보 링크.
- Commit `feat(legal): 언어별 사업자 표기와 legal 사전`.

## Task 5 — 법률 문서 네 언어

- Create `(legal)/_content/types.ts`(`LegalDoc`), `(legal)/_content/{terms,privacy,refund,business}/{ko,ja,en,zh}.tsx` + `index.ts`.
- Modify `(legal)/{terms,privacy,business}/page.tsx` → `getLocale()` 로 문서를 골라 그린다 + `generateMetadata`. Create `(legal)/refund/page.tsx`. `LegalPage` 는 `locale` 을 받아 개정일 라벨·번역본 안내를 사전에서 읽는다.
- 기존 페이지 테스트는 ko 문서의 `Body` 를 렌더하도록 고친다(단언 문자열은 그대로). 새 테스트 `(legal)/_content/content.test.tsx`: 스펙 §5 의 법률 항목 전부.
- Commit `feat(legal): 약관·개인정보·환불정책·사업자정보 네 언어`.

## Task 6 — 문서와 검증

- 로드맵 P6 행 갱신(메일·서비스명은 "해당 없음/유지", 머지 순서 P5 → P6).
- `npm run lint && npm run typecheck && npm test && npm run build`. dev 서버로 공개 페이지 확인(빌드 뒤에는 `.next` 를 지우고 띄운다).
- 새 리뷰어 한 번 → Critical·Important 만 고친다.
