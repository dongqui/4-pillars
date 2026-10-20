# P1. 로케일 기반 (라우팅 · 사전 · 포맷 · 링크)

날짜: 2026-10-20
상위: `2026-10-20-global-roadmap.md`

## 목표

앱 전체에 언어 축을 깐다. 이 작업이 끝나면 `/en/report` 로 들어갔을 때 화면은 아직 한국어지만
`<html lang="en">` 이고 서비스명·제목·공통 버튼만 영어이며, 어떤 링크를 눌러도 `/en` 이 유지된다.
번역 본문(P3), 출생지(P2), LLM(P4), 통화(P5), 법률·메일(P6)은 여기 없다.

## 비목표

- 화면 문구 번역. `common` 네임스페이스 하나만 채운다.
- 통화 포맷. 통화는 언어가 아니라 시장(결제 공급자)에 붙는다. P5.
- 언어 전환 시 `users.locale` 갱신 API. 로그인 때 덮어쓰면 메일 언어로는 충분하다.

## 1. 라우팅과 언어 판별

### 폴더

`api/`, `globals.css`, `icon.svg`, `apple-icon.png` 을 뺀 `src/app/*` 전부를 `src/app/[locale]/` 아래로 옮긴다.
루트 레이아웃도 `[locale]/layout.tsx` 로 옮기고 `<html lang={locale}>` 을 거기서 찍는다. `app/` 바로 아래에는
레이아웃을 두지 않는다 (Next 문서 `internationalization.md` 가 허용하는 형태). `[locale]` 이 지원 언어가 아니면 `notFound()`.

`checkout/complete/route.ts` 는 `[locale]` 로 가지 않고 `src/app/api/payments/return/route.ts` 로 옮긴다.
주문 생성의 `redirectUrl` 은 `${origin}/api/payments/return` 하나. 확정이 끝나면 `getLocale()` 로 현재 언어를
읽어 `localePath(locale, "/checkout/done?…")` 로 보낸다. 결과적으로 **페이지는 `[locale]` 아래, 기계 엔드포인트는
`api/` 아래** 라는 한 줄 규칙이 된다. `api/` 밖에 route handler 는 남지 않는다.

### URL

네 언어 모두 접두사를 단다: `/ko/report`, `/ja/report`, `/en/report`, `/zh/report`. `/` 는 판별만 하고 302 로 보낸다.

### `src/proxy.ts`

matcher 는 `/_next`, 아이콘·정적 파일을 제외한다. `/api` 는 별도 항목으로 매칭해 헤더만 얹는다.

| 요청 | 처리 |
|---|---|
| `/ko/…` `/ja/…` `/en/…` `/zh/…` | 통과. 요청 헤더 `x-locale` 를 그 값으로 얹고, 응답에 `locale` 쿠키를 그 값으로 갱신 |
| `/` | 아래 판별 순서로 언어를 정해 `/{locale}` 로 302 |
| 그 외 접두사 없는 경로 (`/report`) | `locale` 쿠키가 있으면 `/{cookie}/report`, 없으면 `/ko/report` 로 301. 옛 링크 호환 겸 안전망 |
| `/api/*` | 재작성 없음. `locale` 쿠키에서 `x-locale` 헤더만 얹는다 |

`/` 판별 순서: ① `locale` 쿠키 → ② `x-vercel-ip-country` (KR→ko, JP→ja, CN·TW·HK·SG→zh, 그 외→en)
→ ③ `Accept-Language` 최선 일치 → ④ `ko`.
위치를 언어보다 앞에 둔다. 트레이드오프: 해외 거주 한국어 브라우저 사용자가 영어로 떨어진다. 전환기 한 번이면 쿠키로 고정.

`locale` 쿠키: `path=/`, `sameSite=lax`, 1년. httpOnly 아님 (클라이언트가 읽을 일은 없지만 비밀도 아니다).

접두사 없는 링크가 남아 있어도 언어가 조용히 한국어로 떨어지지 않고 리디렉션으로 드러난다. 다만 정상 경로가 아니다. 4절의 규칙으로 0건을 유지한다.

### 읽는 쪽

- 서버 컴포넌트·레이아웃·`generateMetadata`: `params.locale`.
- 깊은 서버 컴포넌트, `api/` 핸들러: `getLocale()` (`src/i18n/server.ts`) 이 요청 헤더 `x-locale` 을 읽는다. 없거나 이상하면 `ko`.
- 클라이언트: `useLocale()` (`src/i18n/client.ts`) 이 `usePathname()` 의 첫 세그먼트를 읽는다. 컨텍스트 배관 없음.

`src/app/funnel/_lib/locale.ts` 의 `getLocale()`(`"ko"` 고정) 과 `Locale` 타입은 지우고 `src/i18n` 을 쓴다.
`localeToCountry` 는 P2 전까지 `ko→KR, ja→JP, en·zh→KR` 로 둔다 (지역 목록이 KR·JP 뿐이다).

## 2. 사전

```
src/i18n/
  locales.ts          LOCALES = ["ko","ja","en","zh"] as const, Locale, DEFAULT_LOCALE = "ko", isLocale()
  path.ts             localePath(locale, path), localeFromPath(path), switchLocalePath(path, target)
  server.ts           getLocale()  — next/headers 를 읽으므로 서버 전용
  client.ts           useLocale()  — "use client"
  format.ts           formatNumber, formatDate, formatTime
  Link.tsx            next/link 래퍼 (4절)
  messages/
    common/ko.ts ja.ts en.ts zh.ts index.ts
    <route>/…         P3 에서 라우트마다 하나씩
```

### 타입으로 강제

네임스페이스마다 `ko.ts` 가 기준이다. `as const` 없이 선언해 값 타입이 `string` 또는 `(…) => string` 이 되게 하고,
다른 언어는 `export const ja: typeof ko = { … }` 로 선언한다. 키가 빠지면 컴파일 에러, 남아도 객체 리터럴 초과 속성 검사로
컴파일 에러. 런타임 키 트리 일치 테스트로 이중 방어한다.

보간·복수형은 사전 값에 함수를 둔다. 언어별 규칙(영어 복수형 등)은 그 언어 파일의 함수 안에서 처리한다.

### 읽는 방식

네임스페이스 `index.ts` 가 `messages: Record<Locale, typeof ko>` 와 `t(locale)` 를 내보낸다.
서버·클라이언트 컴포넌트 모두 필요한 네임스페이스를 직접 import 해 `t(locale).title` 처럼 쓴다. 컨텍스트로 사전을 내리지 않는다.
클라이언트 번들에는 import 한 네임스페이스의 네 언어 분량만 들어간다.

### 경계

라우트 하나 = 네임스페이스 하나. 두 라우트가 같이 쓰는 문구만 `common`. P3 를 라우트별 세션으로 병렬 돌릴 때 파일이 겹치지 않게 하기 위해서다.

### P1 의 `common`

서비스명, 사이트 제목·설명, 언어 전환기 라벨(각 언어의 자기 이름: 한국어·日本語·English·简体中文), 공통 버튼(돌아가기·다시 시도·닫기).

## 3. 포맷 · 폰트 · 메타데이터

### `src/i18n/format.ts`

서버와 브라우저가 다른 문자열을 내는 것을 피하려고 이 코드베이스는 `toLocaleString` 을 쓰지 않는다. 그 원칙대로 손으로 쓴 결정적 포맷터를 둔다.

| 함수 | ko | ja | en | zh |
|---|---|---|---|---|
| `formatNumber(l, 12345)` | 12,345 | 12,345 | 12,345 | 12,345 |
| `formatDate(l, {y:2026,m:10,d:20})` | 2026년 10월 20일 | 2026年10月20日 | October 20, 2026 | 2026年10月20日 |
| `formatTime(l, {h:15,m:5})` | 오후 3:05 | 15:05 | 3:05 PM | 15:05 |

통화는 여기 없다. `formatWon`·`formatKrw` 는 P5 까지 그대로. 퍼널·흐름의 `formatDate`·`formatPeriod` 는 P3 에서 갈아탄다.

### 폰트

레이아웃이 `locale` 을 보고 CSS 링크 하나만 넣는다 (CDN 유지).

| locale | 글꼴 |
|---|---|
| ko · en | Pretendard (현재 그대로) |
| ja | Pretendard JP |
| zh | Noto Sans SC |

`globals.css` 의 `--font-sans` 는 `:lang(ja)`, `:lang(zh)` 선택자로 스택을 바꾼다.

### 메타데이터

`[locale]/layout.tsx` 의 `metadata` 상수를 `generateMetadata({ params })` 로 바꾸고 제목·설명을 `common` 에서 읽는다.
`formatDetection.telephone = false` 는 유지. hreflang 은 넣지 않는다 — 레이아웃 수준의 `alternates.languages` 는 모든 페이지가 `/ja` 를 대체 URL 로 주장하게 되어 틀린 값이다. 페이지별 hreflang 은 사이트맵과 함께 P6.
하위 페이지의 `generateMetadata` 는 P3 에서 각자 사전을 읽는다.

## 4. 링크 · 리디렉션 · 전환기

앱 안의 모든 내부 경로는 접두사를 달고 나간다.

| 자리 | 도구 |
|---|---|
| `<Link href="/report">` (47개 파일) | `src/i18n/Link.tsx` 의 `<Link>`. `next/link` 를 감싼 클라이언트 컴포넌트로 `useLocale()` 을 읽어 접두사를 붙인다. `http…`·`#`·`mailto:` 는 통과 |
| 서버 `redirect("/home")` (약 20곳) | `redirect(localePath(locale, "/home"))`. 페이지는 `params.locale` 을 이미 가진다 |
| 클라이언트 `router.push("/flow/1")` (약 10곳) | `router.push(localePath(locale, …))` |

`src/lib/nav`: `next` 파라미터에 담기는 경로는 `usePathname()` 이 주는 값이라 이미 접두사를 포함한다. 로직은 그대로, `DEFAULT_NEXT` 만 `defaultNext(locale)` 함수로. OAuth 콜백도 `next` 를 따라가니 `/ja/…` 로 돌아온다.

놓친 자리를 잡는 법:
- ESLint `no-restricted-imports` 로 `next/link` 직접 import 금지 (`src/i18n/Link.tsx` 만 예외).
- 테스트 하나가 `src/` 에서 `redirect("/`, `router.push("/`, `router.replace("/`, `new URL("/`, 날 `<a href="/` 리터럴이 0건인지 확인한다 (`/api/…` 는 제외). `<Link href="/report">` 의 리터럴은 래퍼가 접두사를 붙이므로 허용한다.

### 언어 전환기

`src/components/LocaleSwitcher.tsx`. `usePathname()` 에 `switchLocalePath` 를 적용한 네 링크(쿼리 유지). 클릭하면 proxy 가 새 접두사를 보고 쿠키를 갱신하므로 전환기는 쿠키를 만지지 않는다.
자리: 랜딩 상단 내비, 홈 지원 메뉴(`AppMenu`). P1 에서는 텍스트 링크 수준.

### `users.locale`

마이그레이션 한 장: `ALTER TABLE users ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'ko' CHECK (locale IN ('ko','ja','en','zh'))`.
OAuth 콜백이 계정 생성·로그인 때 `getLocale()` 값을 적는다.

## 5. 테스트

| 대상 | 검사 |
|---|---|
| `locales.ts` · `path.ts` | `isLocale`, `localePath`, `localeFromPath`, `switchLocalePath` (쿼리 유지, 접두사 없는 경로) |
| `proxy.ts` | `next/experimental/testing/server` 로 실제 함수를 돌린다. `/` → 쿠키·국가·Accept-Language 각 경로의 302 목적지, `/report` → `/ko/report` 301, 쿠키 `ja` 일 때 `/report` → `/ja/report`, `/ja/report` 통과 + 쿠키 갱신 + `x-locale`, `/api/*` 는 재작성 없이 헤더만 |
| `server.ts` | `x-locale` → locale, 없거나 이상하면 `ko` |
| `messages/*` | 네 언어 키 트리 일치, 빈 문자열 없음 |
| `format.ts` | 표 그대로 |
| `Link.tsx` | 내부 경로 접두사, 외부·앵커·mailto 통과 |
| 리포 규칙 | `next/link` 직접 import 0건(린트), redirect·push·replace·new URL·날 앵커의 경로 리터럴 0건(테스트) |
| `layout` | `generateMetadata` 가 언어별 제목, `telephone: false` |

기존 테스트는 import 경로만 바뀌고 전부 통과해야 한다.

## 6. 이행 순서

한 브랜치. 각 단계 끝에 `typecheck` · `test` · `build` 통과.

1. `src/i18n/` 기반: locales, path, server, client, format, `common` 네 언어. 아직 아무도 안 쓴다.
2. `proxy.ts` + 테스트. `[locale]` 폴더가 없어 `/ko/…` 는 404 지만 테스트는 통과.
3. 폴더 이동 한 커밋. `git mv` 로 `(legal) _components _lib checkout consult flow funnel home login map match page.tsx layout.tsx layout.test.tsx report reveal` → `src/app/[locale]/`. `checkout/complete/route.ts` → `api/payments/return/route.ts`. `@/app/report/…` 류 import 열 곳 수정. 레이아웃이 `params.locale` 을 읽어 `lang`·폰트·메타를 찍는다.
4. 링크·리디렉션 전환 약 100곳 + 린트 규칙 + 리터럴 0건 테스트.
5. 언어 전환기, `users.locale` 마이그레이션과 콜백.
6. 실기기 확인: `/` 국가별 분기, `/ja/funnel` → 리포트 → 지도 공유 → 로그인 복귀까지 접두사 유지.

## 알려진 트레이드오프

- 폴더 이동으로 그 커밋의 `git blame` 이 한 번 끊긴다. `git log --follow` 로는 따라간다.
- 위치 우선 판별은 해외 거주 한국어 사용자를 영어로 보낸다.
- `x-vercel-ip-country` 는 Vercel 전용. 호스팅을 옮기면 그 줄만 바꾼다.
- 음력 입력은 한국 음력(KST) 이다. 중국 음력과 드물게 하루 어긋난다. P2 에서 표기한다.
