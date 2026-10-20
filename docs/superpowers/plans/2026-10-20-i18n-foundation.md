# P1 로케일 기반 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 앱 전체에 언어 축(`ko`·`ja`·`en`·`zh`)을 깐다. `/en/report` 로 들어가면 화면은 아직 한국어지만 `<html lang="en">` 이고 서비스명·제목만 영어이며, 어떤 링크를 눌러도 `/en` 이 유지된다.

**Architecture:** 모든 페이지를 `src/app/[locale]/` 아래로 옮기고, `src/proxy.ts` 가 `/` 와 접두사 없는 경로를 언어 접두사 URL 로 보내며 요청 헤더 `x-locale` 을 얹는다. 서버는 `params.locale` 또는 `getLocale()`(헤더), 클라이언트는 `useLocale()`(`usePathname` 접두사)로 읽는다. 번역 문자열은 `src/i18n/messages/<ns>/{ko,ja,en,zh}.ts` 타입 사전이고 `ko` 가 기준 타입이다. 내부 링크는 `src/i18n/Link.tsx` 래퍼가 접두사를 붙이고, `redirect`·`router.push`·`NextResponse.redirect` 는 `localePath(locale, path)` 를 명시한다.

**Tech Stack:** Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript, vitest(node 환경, `react-dom/server` 로 컴포넌트 렌더), `next/experimental/testing/server` 로 proxy 검사.

**Spec:** `docs/superpowers/specs/2026-10-20-i18n-foundation-design.md` (상위: `2026-10-20-global-roadmap.md`)

## Global Constraints

- 지원 언어는 정확히 `["ko", "ja", "en", "zh"]`, 기본값 `"ko"`. 번체·다른 언어는 넣지 않는다.
- 네 언어 모두 접두사를 단다. `/` 는 판별만 하고 302 로 보낸다. 접두사 없는 다른 경로는 301.
- `/` 판별 순서: `locale` 쿠키 → `x-vercel-ip-country` (KR→ko, JP→ja, CN·TW·HK·SG→zh, 그 외 국가→en) → `Accept-Language` → `ko`.
- `locale` 쿠키: `path=/`, `sameSite=lax`, `maxAge=31536000`(1년), httpOnly 아님.
- 요청 헤더 이름은 `x-locale`. proxy 는 매칭되는 모든 요청에서 이 헤더를 **덮어쓴다**(클라이언트가 보낸 값을 믿지 않는다).
- `toLocaleString`·`Intl` 을 쓰지 않는다. 포맷터는 손으로 쓴 결정적 함수다.
- 외부 i18n 라이브러리를 설치하지 않는다. `negotiator`·`@formatjs/*` 포함.
- `next/link` 직접 import 는 `src/i18n/Link.tsx` 한 곳만 허용한다.
- 페이지는 `src/app/[locale]/` 아래, 기계 엔드포인트(route handler)는 `src/app/api/` 아래. `api/` 밖에 `route.ts` 를 남기지 않는다.
- 마이그레이션은 파일 하나에 SQL 문장 하나. 다음 번호는 `0058`.
- 한국어 화면 문구는 이 계획에서 번역하지 않는다. `common` 네임스페이스만 네 언어로 채운다.
- 커밋 메시지는 저장소 관례대로 `feat(i18n): …` 형식의 한국어 한 줄이며, 끝에 `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>` 을 붙인다.
- 각 Task 끝에 `npm run typecheck && npm test` 가 통과해야 한다. Task 5 이후에는 `npm run build` 도 통과해야 한다.

## Review Focus

- 클라이언트가 `/api/saju` 요청에 `x-locale: en` 을 직접 실어 보내도 proxy 가 쿠키 값(또는 `ko`)으로 덮어써야 한다. 안 그러면 P4 에서 남의 언어 캐시를 쓰게 할 수 있다. → Task 4 proxy 테스트.
- `/?utm_source=x` 처럼 쿼리가 붙은 `/` 는 302 목적지에 쿼리를 유지해야 한다. `/ko` 와 `/ko/` 는 둘 다 통과해야 한다. → Task 4 proxy 테스트.
- `Accept-Language: zh-TW,zh;q=0.9` 는 `zh`, `en-US,ko;q=0.8` 은 `en`, `*` 나 빈 값은 `null`(→ `ko`) 이어야 한다. 지역 부호를 떼고 주 언어만 본다. → Task 4 detect 테스트.
- `/ja` 화면에서 `<Link href="/en/report">` 처럼 이미 다른 접두사가 있는 href 는 그대로 둬야 한다(전환기가 이 성질에 기댄다). `localePath(l, "/")` 는 `/ja` 이지 `/ja/` 가 아니다. → Task 1 path 테스트.
- `safeNextPath(undefined, "ja")` 의 기본값은 `/ja/home` 이어야 한다. `/home` 으로 떨어지면 proxy 안전망이 301 로 잡긴 하지만 접두사 규칙을 어긴 것이다. → Task 7 next-param 테스트.

---

### Task 1: 로케일 타입과 경로 헬퍼

**Files:**
- Create: `src/i18n/locales.ts`
- Create: `src/i18n/path.ts`
- Test: `src/i18n/locales.test.ts`, `src/i18n/path.test.ts`

**Interfaces:**
- Produces (`locales.ts`):
  - `export const LOCALES = ["ko", "ja", "en", "zh"] as const;`
  - `export type Locale = (typeof LOCALES)[number];`
  - `export const DEFAULT_LOCALE: Locale = "ko";`
  - `export const LOCALE_COOKIE = "locale";` `export const LOCALE_HEADER = "x-locale";`
  - `export function isLocale(v: unknown): v is Locale`
- Produces (`path.ts`):
  - `export function localeFromPath(path: string): Locale | null` — 첫 세그먼트가 지원 언어면 그 값. `/ja`, `/ja/`, `/ja/report?x=1` 모두 `ja`. `/japan` 은 `null`.
  - `export function stripLocale(path: string): string` — 접두사를 뗀 경로. `/ja` → `/`, `/ja/report` → `/report`, `/report` → `/report`.
  - `export function localePath(locale: Locale, path: string): string` — 규칙: `://` 포함, `#`·`mailto:`·`tel:` 로 시작 → 그대로. `/api` 또는 `/api/…` → 그대로. 이미 지원 언어 접두사가 있으면(다른 언어라도) 그대로. 그 외 `/${locale}${path}`, 단 `path === "/"` 면 `/${locale}`.
  - `export function switchLocalePath(pathWithQuery: string, target: Locale): string` — 경로 부분의 기존 접두사를 떼고 `target` 을 붙인다. 쿼리·해시는 유지. `/ja/report?x=1` → `/en/report?x=1`, `/` → `/ja`, `/ja` → `/en`.

- [ ] **Step 1: `locales.test.ts` 작성**

```ts
import { describe, it, expect } from "vitest";
import { DEFAULT_LOCALE, LOCALES, isLocale } from "./locales";

describe("locales", () => {
  it("네 언어, 기본은 ko", () => {
    expect(LOCALES).toEqual(["ko", "ja", "en", "zh"]);
    expect(DEFAULT_LOCALE).toBe("ko");
  });
  it("isLocale 은 지원 언어만 통과시킨다", () => {
    for (const l of LOCALES) expect(isLocale(l)).toBe(true);
    expect(isLocale("zh-TW")).toBe(false);
    expect(isLocale("KO")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(isLocale(1)).toBe(false);
  });
});
```

- [ ] **Step 2: `path.test.ts` 작성**

```ts
import { describe, it, expect } from "vitest";
import { localeFromPath, localePath, stripLocale, switchLocalePath } from "./path";

describe("localeFromPath", () => {
  it("첫 세그먼트가 지원 언어면 그 값", () => {
    expect(localeFromPath("/ja")).toBe("ja");
    expect(localeFromPath("/ja/")).toBe("ja");
    expect(localeFromPath("/ja/report?x=1")).toBe("ja");
  });
  it("아니면 null", () => {
    expect(localeFromPath("/")).toBeNull();
    expect(localeFromPath("/report")).toBeNull();
    expect(localeFromPath("/japan/report")).toBeNull();
  });
});

describe("stripLocale", () => {
  it("접두사를 뗀다", () => {
    expect(stripLocale("/ja")).toBe("/");
    expect(stripLocale("/ja/")).toBe("/");
    expect(stripLocale("/ja/report")).toBe("/report");
    expect(stripLocale("/report")).toBe("/report");
  });
});

describe("localePath", () => {
  it("내부 경로에 접두사를 붙인다", () => {
    expect(localePath("ja", "/report")).toBe("/ja/report");
    expect(localePath("ja", "/report?profile=3")).toBe("/ja/report?profile=3");
    expect(localePath("ja", "/")).toBe("/ja");
  });
  it("이미 접두사가 있으면 다른 언어라도 그대로 — 전환기가 이 성질에 기댄다", () => {
    expect(localePath("ja", "/en/report")).toBe("/en/report");
    expect(localePath("ja", "/ja")).toBe("/ja");
  });
  it("/api 는 기계 엔드포인트라 건드리지 않는다", () => {
    expect(localePath("ja", "/api/auth/login/google?next=%2Fja%2Fhome")).toBe("/api/auth/login/google?next=%2Fja%2Fhome");
    expect(localePath("ja", "/api")).toBe("/api");
    expect(localePath("ja", "/apis")).toBe("/ja/apis");
  });
  it("외부·앵커·mailto·tel 은 그대로", () => {
    expect(localePath("ja", "https://example.com/x")).toBe("https://example.com/x");
    expect(localePath("ja", "#top")).toBe("#top");
    expect(localePath("ja", "mailto:a@b.c")).toBe("mailto:a@b.c");
    expect(localePath("ja", "tel:0212345678")).toBe("tel:0212345678");
  });
});

describe("switchLocalePath", () => {
  it("접두사를 바꾸고 쿼리·해시를 유지한다", () => {
    expect(switchLocalePath("/ja/report?x=1", "en")).toBe("/en/report?x=1");
    expect(switchLocalePath("/ja/report#s", "zh")).toBe("/zh/report#s");
  });
  it("루트와 접두사 없는 경로", () => {
    expect(switchLocalePath("/", "ja")).toBe("/ja");
    expect(switchLocalePath("/ja", "en")).toBe("/en");
    expect(switchLocalePath("/report", "en")).toBe("/en/report");
  });
});
```

- [ ] **Step 3: 실패 확인**

Run: `npx vitest run src/i18n/`
Expected: FAIL — 모듈을 찾을 수 없음.

- [ ] **Step 4: `locales.ts`, `path.ts` 구현**

Interfaces 블록의 시그니처와 규칙대로. `path.ts` 는 `locales.ts` 만 import 한다(Next 에 의존하지 않는 순수 함수 — proxy 와 클라이언트 양쪽에서 쓴다).

- [ ] **Step 5: 통과 확인**

Run: `npx vitest run src/i18n/`
Expected: PASS

- [ ] **Step 6: 커밋**

```bash
git add src/i18n/locales.ts src/i18n/path.ts src/i18n/locales.test.ts src/i18n/path.test.ts
git commit -m "feat(i18n): 로케일 타입과 경로 헬퍼" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 2: `common` 사전 네 언어와 키 일치 검사

**Files:**
- Create: `src/i18n/messages/common/ko.ts`, `ja.ts`, `en.ts`, `zh.ts`, `index.ts`
- Create: `src/i18n/messages/parity.ts` (키 트리 헬퍼. P3 의 모든 네임스페이스가 재사용)
- Test: `src/i18n/messages/common/common.test.ts`

**Interfaces:**
- Consumes: `Locale`, `LOCALES` (Task 1)
- Produces:
  - `ko.ts`: `export const ko = { serviceName: "프로젝트 사주", siteTitle: "프로젝트 사주", siteDescription: "생년월일시로 사주 원국을 계산하는 AI 사주 리포트 서비스", localeName: "한국어", language: "언어", back: "돌아가기", retry: "다시 시도", close: "닫기" };` (`as const` 없음)
  - `ja.ts`: `export const ja: typeof ko = { serviceName: "Project Saju", siteTitle: "Project Saju", siteDescription: "生年月日と時刻から四柱推命の命式を計算するAIレポート", localeName: "日本語", language: "言語", back: "戻る", retry: "再試行", close: "閉じる" };`
  - `en.ts`: `serviceName: "Project Saju", siteTitle: "Project Saju", siteDescription: "An AI Four Pillars (Saju) report calculated from your date and time of birth", localeName: "English", language: "Language", back: "Back", retry: "Retry", close: "Close"`
  - `zh.ts`: `serviceName: "Project Saju", siteTitle: "Project Saju", siteDescription: "根据出生日期和时间计算四柱命盘的 AI 报告", localeName: "简体中文", language: "语言", back: "返回", retry: "重试", close: "关闭"`
  - `index.ts`: `export type CommonMessages = typeof ko;` `export const messages: Record<Locale, CommonMessages>;` `export function t(locale: Locale): CommonMessages`
  - `parity.ts`: `export function keyTree(obj: Record<string, unknown>, prefix?: string): string[]` — 중첩 객체를 `a.b.c` 경로 목록으로 편다(정렬됨). 함수 값은 리프로 본다. `export function emptyLeaves(obj: Record<string, unknown>, prefix?: string): string[]` — 값이 빈 문자열인 경로 목록.
- 일본어·중국어 서비스명이 `"Project Saju"` 인 것은 임시다. 로드맵 P6 "서비스명" 에서 정한다.

- [ ] **Step 1: `common.test.ts` 작성**

```ts
import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { messages, t } from "./index";
import { ko } from "./ko";
import { emptyLeaves, keyTree } from "../parity";

describe("common 사전", () => {
  it("네 언어의 키 트리가 ko 와 같다", () => {
    const base = keyTree(ko);
    for (const l of LOCALES) expect(keyTree(messages[l])).toEqual(base);
  });
  it("빈 문자열이 없다", () => {
    for (const l of LOCALES) expect(emptyLeaves(messages[l])).toEqual([]);
  });
  it("t 는 그 언어 사전을 돌려준다", () => {
    expect(t("ja").localeName).toBe("日本語");
    expect(t("en").back).toBe("Back");
    expect(t("ko")).toBe(ko);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/i18n/messages`
Expected: FAIL — 모듈 없음.

- [ ] **Step 3: 구현**

Interfaces 의 값 그대로. `index.ts` 의 `messages` 는 `{ ko, ja, en, zh }`.

- [ ] **Step 4: 타입 강제 확인 (일회성)**

`ja.ts` 에서 `close` 키를 잠시 지우고 `npm run typecheck` 를 돌려 에러가 나는지 본다. 키를 하나 더 추가해도(`extra: "x"`) 에러가 나는지 본다. 둘 다 확인한 뒤 되돌린다.
Expected: 두 경우 모두 `tsc` 에러.

- [ ] **Step 5: 통과 확인**

Run: `npx vitest run src/i18n && npm run typecheck`
Expected: PASS

- [ ] **Step 6: 커밋**

```bash
git add src/i18n/messages
git commit -m "feat(i18n): common 사전 네 언어와 키 일치 검사" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 3: 언어별 포맷터

**Files:**
- Create: `src/i18n/format.ts`
- Test: `src/i18n/format.test.ts`

**Interfaces:**
- Consumes: `Locale` (Task 1)
- Produces:
  - `export function formatNumber(locale: Locale, n: number): string` — 세 자리 쉼표. 네 언어 동일. 음수·소수는 정수부만 쉼표.
  - `export function formatDate(locale: Locale, d: { y: number; m: number; d: number }): string`
  - `export function formatTime(locale: Locale, t: { h: number; m: number }): string` — `h` 는 0–23.
- 규칙: ko `오전/오후 h:mm`(h 는 12시간제, 0시→12, 12시→12), en `h:mm AM/PM` 같은 규칙, ja·zh `h:mm`(24시간제, 시는 패딩 없음, 분은 두 자리). 날짜: ko `2026년 10월 20일`, ja·zh `2026年10月20日`, en `October 20, 2026`.

- [ ] **Step 1: `format.test.ts` 작성**

```ts
import { describe, it, expect } from "vitest";
import { formatDate, formatNumber, formatTime } from "./format";

describe("formatNumber", () => {
  it("세 자리 쉼표, 네 언어 동일", () => {
    expect(formatNumber("ko", 12345)).toBe("12,345");
    expect(formatNumber("en", 1000000)).toBe("1,000,000");
    expect(formatNumber("zh", 999)).toBe("999");
    expect(formatNumber("ja", -12345)).toBe("-12,345");
  });
});

describe("formatDate", () => {
  const d = { y: 2026, m: 10, d: 20 };
  it("언어별 표기", () => {
    expect(formatDate("ko", d)).toBe("2026년 10월 20일");
    expect(formatDate("ja", d)).toBe("2026年10月20日");
    expect(formatDate("zh", d)).toBe("2026年10月20日");
    expect(formatDate("en", d)).toBe("October 20, 2026");
    expect(formatDate("en", { y: 2026, m: 1, d: 5 })).toBe("January 5, 2026");
  });
});

describe("formatTime", () => {
  it("ko·en 은 12시간제, ja·zh 는 24시간제", () => {
    expect(formatTime("ko", { h: 15, m: 5 })).toBe("오후 3:05");
    expect(formatTime("ko", { h: 0, m: 30 })).toBe("오전 12:30");
    expect(formatTime("ko", { h: 12, m: 0 })).toBe("오후 12:00");
    expect(formatTime("en", { h: 15, m: 5 })).toBe("3:05 PM");
    expect(formatTime("en", { h: 9, m: 0 })).toBe("9:00 AM");
    expect(formatTime("ja", { h: 15, m: 5 })).toBe("15:05");
    expect(formatTime("zh", { h: 9, m: 5 })).toBe("9:05");
  });
});
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/i18n/format` → FAIL.

- [ ] **Step 3: 구현** — `Intl`·`toLocaleString` 없이. 영어 월 이름은 파일 안의 12개 배열.

- [ ] **Step 4: 통과 확인** — `npx vitest run src/i18n` → PASS.

- [ ] **Step 5: 커밋**

```bash
git add src/i18n/format.ts src/i18n/format.test.ts
git commit -m "feat(i18n): 언어별 숫자·날짜·시각 포맷터" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 4: 언어 판별, proxy, 서버·클라이언트 읽기

**Files:**
- Create: `src/i18n/detect.ts`, `src/i18n/server.ts`, `src/i18n/client.ts`
- Create: `src/proxy.ts`
- Test: `src/i18n/detect.test.ts`, `src/i18n/server.test.ts`, `src/i18n/client.test.ts`, `src/proxy.test.ts`

**Interfaces:**
- Consumes: Task 1 전부.
- Produces (`detect.ts`, 순수 함수):
  - `export function parseAcceptLanguage(header: string | null | undefined): Locale | null` — 쉼표로 나눠 `q` 내림차순, 각 태그의 주 언어(`-` 앞)가 지원 언어면 첫 일치를 반환. `*`·빈 값은 `null`.
  - `export function localeFromCountry(country: string | null | undefined): Locale | null` — 대소문자 무시. `KR→ko`, `JP→ja`, `CN·TW·HK·SG→zh`, 그 외 비어 있지 않은 값→`en`, 비었으면 `null`.
  - `export function resolveLocale(i: { cookie?: string | null; country?: string | null; acceptLanguage?: string | null }): Locale` — 쿠키(isLocale 통과 시) → 국가 → Accept-Language → `DEFAULT_LOCALE`.
- Produces (`server.ts`): `export async function getLocale(): Promise<Locale>` — `headers()` 의 `x-locale` 이 `isLocale` 이면 그 값, 아니면 `DEFAULT_LOCALE`.
- Produces (`client.ts`, `"use client"`): `export function useLocale(): Locale` — `localeFromPath(usePathname()) ?? DEFAULT_LOCALE`.
- Produces (`proxy.ts`): `export function proxy(req: NextRequest): NextResponse` 와 `export const config = { matcher: ["/((?!_next|.*\\..*).*)"] }`. 동작은 아래 표. 모든 분기에서 상류 요청 헤더 `x-locale` 을 `new Headers(req.headers)` 에 `set` 으로 덮어쓴다.

| 경로 | 응답 |
|---|---|
| `/api…` | `NextResponse.next({ request: { headers } })`, `x-locale` = 쿠키(isLocale) 또는 `ko`. 쿠키는 안 건드림 |
| `/{locale}` 또는 `/{locale}/…` | `NextResponse.next({ request: { headers } })`, `x-locale` = 접두사. 응답 쿠키 `locale` = 접두사 (Global Constraints 의 옵션) |
| `/` (쿼리 포함) | `NextResponse.redirect(new URL("/" + resolveLocale(...) + search, req.url), 302)` |
| 그 외 | `NextResponse.redirect(new URL("/" + (쿠키 isLocale ? 쿠키 : "ko") + pathname + search, req.url), 301)` |

- [ ] **Step 1: `detect.test.ts` 작성**

```ts
import { describe, it, expect } from "vitest";
import { localeFromCountry, parseAcceptLanguage, resolveLocale } from "./detect";

describe("parseAcceptLanguage", () => {
  it("q 순서로 첫 지원 언어", () => {
    expect(parseAcceptLanguage("ja,en-US;q=0.9,en;q=0.8")).toBe("ja");
    expect(parseAcceptLanguage("fr-FR,fr;q=0.9,en;q=0.5")).toBe("en");
    expect(parseAcceptLanguage("en-US,ko;q=0.8")).toBe("en");
    expect(parseAcceptLanguage("zh-TW,zh;q=0.9")).toBe("zh");
    expect(parseAcceptLanguage("fr;q=0.5,ko;q=0.9")).toBe("ko");
  });
  it("와일드카드·빈 값·미지원만 있으면 null", () => {
    expect(parseAcceptLanguage("*")).toBeNull();
    expect(parseAcceptLanguage("")).toBeNull();
    expect(parseAcceptLanguage(null)).toBeNull();
    expect(parseAcceptLanguage("de,fr")).toBeNull();
  });
});

describe("localeFromCountry", () => {
  it("국가 → 언어", () => {
    expect(localeFromCountry("KR")).toBe("ko");
    expect(localeFromCountry("jp")).toBe("ja");
    for (const c of ["CN", "TW", "HK", "SG"]) expect(localeFromCountry(c)).toBe("zh");
    expect(localeFromCountry("US")).toBe("en");
    expect(localeFromCountry("DE")).toBe("en");
  });
  it("없으면 null — 다음 단계로 넘긴다", () => {
    expect(localeFromCountry(null)).toBeNull();
    expect(localeFromCountry("")).toBeNull();
  });
});

describe("resolveLocale", () => {
  it("쿠키 > 국가 > Accept-Language > ko", () => {
    expect(resolveLocale({ cookie: "zh", country: "JP", acceptLanguage: "en" })).toBe("zh");
    expect(resolveLocale({ cookie: "xx", country: "JP", acceptLanguage: "en" })).toBe("ja");
    expect(resolveLocale({ country: null, acceptLanguage: "en" })).toBe("en");
    expect(resolveLocale({})).toBe("ko");
  });
});
```

- [ ] **Step 2: `proxy.test.ts` 작성**

```ts
import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { getRedirectUrl, unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "./proxy";

function req(path: string, o: { cookie?: string; headers?: Record<string, string> } = {}) {
  const r = new NextRequest(new URL(path, "https://saju.example"), { headers: o.headers });
  if (o.cookie) r.cookies.set("locale", o.cookie);
  return r;
}

describe("matcher", () => {
  it("페이지·api·루트는 잡고, _next 와 파일은 안 잡는다", () => {
    for (const url of ["/", "/ja/report", "/report", "/api/saju"])
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
    for (const url of ["/_next/static/a.js", "/icon.svg", "/apple-icon.png"])
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
  });
});

describe("/", () => {
  it("쿠키가 있으면 그 언어로 302, 쿼리 유지", () => {
    const res = proxy(req("/?utm=x", { cookie: "ja" }));
    expect(res.status).toBe(302);
    expect(getRedirectUrl(res)).toBe("https://saju.example/ja?utm=x");
  });
  it("쿠키 없으면 접속 국가", () => {
    expect(getRedirectUrl(proxy(req("/", { headers: { "x-vercel-ip-country": "US" } })))).toBe("https://saju.example/en");
    expect(getRedirectUrl(proxy(req("/", { headers: { "x-vercel-ip-country": "KR" } })))).toBe("https://saju.example/ko");
  });
  it("국가도 없으면 Accept-Language, 그것도 없으면 ko", () => {
    expect(getRedirectUrl(proxy(req("/", { headers: { "accept-language": "zh-CN,zh;q=0.9" } })))).toBe("https://saju.example/zh");
    expect(getRedirectUrl(proxy(req("/")))).toBe("https://saju.example/ko");
  });
});

describe("접두사 있는 경로", () => {
  it("통과하며 x-locale 헤더를 얹고 쿠키를 갱신한다", () => {
    const res = proxy(req("/ja/report?profile=1", { headers: { "x-locale": "en" } }));
    expect(getRedirectUrl(res)).toBeNull();
    expect(res.headers.get("x-middleware-request-x-locale")).toBe("ja");
    expect(res.cookies.get("locale")?.value).toBe("ja");
    expect(res.cookies.get("locale")?.maxAge).toBe(31536000);
    expect(res.cookies.get("locale")?.path).toBe("/");
  });
  it("/ko 와 /ko/ 도 통과", () => {
    expect(getRedirectUrl(proxy(req("/ko")))).toBeNull();
    expect(getRedirectUrl(proxy(req("/ko/")))).toBeNull();
  });
});

describe("접두사 없는 경로", () => {
  it("쿠키 언어로 301, 없으면 ko", () => {
    const a = proxy(req("/map/abc?x=1", { cookie: "ja" }));
    expect(a.status).toBe(301);
    expect(getRedirectUrl(a)).toBe("https://saju.example/ja/map/abc?x=1");
    expect(getRedirectUrl(proxy(req("/report")))).toBe("https://saju.example/ko/report");
    expect(getRedirectUrl(proxy(req("/japan")))).toBe("https://saju.example/ko/japan");
  });
});

describe("/api", () => {
  it("재작성 없이 쿠키에서 x-locale 만 얹고, 클라이언트가 보낸 x-locale 은 덮어쓴다", () => {
    const res = proxy(req("/api/saju", { cookie: "ja", headers: { "x-locale": "en" } }));
    expect(getRedirectUrl(res)).toBeNull();
    expect(res.headers.get("x-middleware-request-x-locale")).toBe("ja");
    expect(res.cookies.get("locale")).toBeUndefined();
    expect(proxy(req("/api/saju")).headers.get("x-middleware-request-x-locale")).toBe("ko");
  });
});
```

`x-middleware-request-<name>` 은 `NextResponse.next({ request: { headers } })` 가 상류 요청 헤더를 실어 보내는 내부 응답 헤더다. 이 이름이 이 Next 버전에서 다르면 `node_modules/next/dist/server/web/spec-extension/response.js` 의 `next()` 구현에서 접두사를 확인해 테스트를 맞춘다.

- [ ] **Step 3: `server.test.ts` · `client.test.ts` 작성**

```ts
// server.test.ts
import { describe, it, expect, vi } from "vitest";
const h = vi.hoisted(() => ({ value: null as string | null }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(h.value ? { "x-locale": h.value } : {}) }));
import { getLocale } from "./server";

describe("getLocale", () => {
  it("x-locale 헤더를 읽는다", async () => { h.value = "ja"; expect(await getLocale()).toBe("ja"); });
  it("없거나 이상하면 ko", async () => {
    h.value = null; expect(await getLocale()).toBe("ko");
    h.value = "xx"; expect(await getLocale()).toBe("ko");
  });
});
```

```ts
// client.test.ts
import { describe, it, expect, vi } from "vitest";
const p = vi.hoisted(() => ({ value: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => p.value }));
import { useLocale } from "./client";

describe("useLocale", () => {
  it("경로 접두사를 읽는다", () => { p.value = "/zh/map/abc"; expect(useLocale()).toBe("zh"); });
  it("접두사가 없으면 ko", () => { p.value = "/report"; expect(useLocale()).toBe("ko"); });
});
```

- [ ] **Step 4: 실패 확인** — `npx vitest run src/i18n src/proxy.test.ts` → FAIL.

- [ ] **Step 5: `detect.ts`, `server.ts`, `client.ts`, `proxy.ts` 구현**

Interfaces 의 시그니처와 표대로. `proxy.ts` 는 `src/i18n/locales.ts`·`path.ts`·`detect.ts` 만 import 한다(DB·Redis 모듈을 끌어오지 않는다 — proxy 는 모든 요청마다 돈다).

- [ ] **Step 6: 통과 확인** — `npx vitest run src/i18n src/proxy.test.ts && npm run typecheck` → PASS.

- [ ] **Step 7: 커밋**

```bash
git add src/i18n/detect.ts src/i18n/server.ts src/i18n/client.ts src/proxy.ts src/i18n/*.test.ts src/proxy.test.ts
git commit -m "feat(i18n): proxy 가 언어 접두사를 판별하고 x-locale 을 얹는다" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 5: 폴더 이동과 `[locale]` 레이아웃

**Files:**
- Move (`git mv`): `src/app/{(legal),_components,_lib,checkout,consult,flow,funnel,home,login,map,match,page.tsx,layout.tsx,layout.test.tsx,report,reveal}` → `src/app/[locale]/`
- Move: `src/app/checkout/complete/route.ts` → `src/app/api/payments/return/route.ts` (이동 뒤 `[locale]/checkout/complete/` 디렉터리는 비어 있으니 지운다)
- Modify: `src/app/[locale]/layout.tsx`, `src/app/[locale]/layout.test.tsx`, `src/app/globals.css`
- Modify: `src/app/api/payments/orders/_lib/handler.ts:124` (`redirectUrl`), `handler.test.ts:132`, `src/app/[locale]/checkout/_hooks/use-payment.ts` 주석, `src/app/[locale]/checkout/done/page.tsx` 주석
- Modify: `src/app/api/payments/return/route.ts` — 리디렉션 경로에 접두사
- Delete: `src/app/[locale]/funnel/_lib/locale.ts`
- Modify: `src/lib/regions.ts` (`localeToCountry` 이사), `src/app/[locale]/funnel/_components/steps/{BirthPlaceStep,ReviewStep}.tsx`
- Modify: `@/app/report/…`, `@/app/flow/…`, `@/app/_lib/…` 를 import 하는 파일 전부 (`rg -l 'from "@/app/(?!api/)' src` 로 찾는다. 약 10개)

**Interfaces:**
- Consumes: `isLocale`, `Locale`, `localePath` (Task 1), `t` from `@/i18n/messages/common` (Task 2), `getLocale` (Task 4), `useLocale` (Task 4)
- Produces:
  - `src/app/[locale]/layout.tsx`: `export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata>` — `isLocale` 아니면 `notFound()`. `title: t(locale).siteTitle`, `description: t(locale).siteDescription`, `formatDetection: { telephone: false }` 유지. `export default async function RootLayout({ children, params })` — `isLocale` 아니면 `notFound()`. `<html lang={locale}>`, `<head>` 에 `FONT_LINKS[locale]` 하나.
  - `FONT_LINKS: Record<Locale, string>` = ko·en: `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css`, ja: `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-jp.css`, zh: `https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&display=swap`
  - `src/lib/regions.ts`: `export function localeToCountry(locale: Locale): Country` — `ja→"JP"`, 그 외 `"KR"`. (P2 전까지의 임시 규칙. 지역 목록이 KR·JP 뿐이다.)

- [ ] **Step 1: 폰트 URL 확인**

Run: `curl -sI https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-jp.css | head -1`
Expected: `HTTP/2 200`. 아니면 같은 저장소의 `dist/web/static/` 목록에서 JP 파일명을 찾아 `FONT_LINKS` 를 맞춘다.

- [ ] **Step 2: `layout.test.tsx` 를 먼저 고친다**

```tsx
import { test, expect } from "vitest";
import { generateMetadata } from "./layout";

const params = (locale: string) => ({ params: Promise.resolve({ locale }) });

test("언어별 제목", async () => {
  expect((await generateMetadata(params("ko"))).title).toBe("프로젝트 사주");
  expect((await generateMetadata(params("en"))).title).toBe("Project Saju");
});

test("전화번호 자동 인식을 끈다 — iOS Safari 가 사업자등록번호를 tel 링크로 바꿔 하이드레이션을 깬다", async () => {
  expect((await generateMetadata(params("ko"))).formatDetection?.telephone).toBe(false);
});
```

(이 파일은 Step 3 에서 `[locale]/` 로 함께 옮긴다. `notFound()` 는 `next/navigation` 이 throw 하므로 지원 언어가 아닐 때의 검사는 `await expect(generateMetadata(params("xx"))).rejects.toThrow()` 로 한 줄 추가한다.)

- [ ] **Step 3: `git mv` 로 이동**

```bash
cd src/app && mkdir "[locale]" && git mv "(legal)" _components _lib checkout consult flow funnel home login map match page.tsx layout.tsx layout.test.tsx report reveal "[locale]/" && cd ../..
git mv "src/app/[locale]/checkout/complete/route.ts" src/app/api/payments/return/route.ts
rmdir "src/app/[locale]/checkout/complete"
```

- [ ] **Step 4: import 경로 수정**

`rg -n 'from "@/app/(?!api/)' src` 로 나온 자리를 `@/app/[locale]/…` 로 바꾼다. 상대 경로 import 는 같이 옮겨졌으므로 그대로다. `npm run typecheck` 가 0 에러가 될 때까지.

- [ ] **Step 5: 레이아웃·CSS**

- `layout.tsx` 를 Interfaces 대로 바꾼다 (`metadata` 상수 → `generateMetadata`).
- `globals.css` 의 `body { … }` 앞에 추가:

```css
html:lang(ja) { --font-sans: "Pretendard JP", "Pretendard JP Variable", -apple-system, system-ui, sans-serif; }
html:lang(zh) { --font-sans: "Noto Sans SC", -apple-system, system-ui, sans-serif; }
```

- [ ] **Step 6: locale 스텁 제거**

- `src/lib/regions.ts` 에 `localeToCountry` 를 옮긴다(`import type { Locale } from "@/i18n/locales"`).
- `BirthPlaceStep.tsx`: `const locale = useLocale(); const country = localeToCountry(locale);`
- `ReviewStep.tsx`: `getLocale() === "ja"` → `useLocale() === "ja"` (훅 규칙에 맞게 컴포넌트 최상위에서 호출).
- `funnel/_lib/locale.ts` 삭제. `rg -n "_lib/locale\"" src` 가 0건.

- [ ] **Step 7: PG 복귀 URL**

- `handler.ts:124`: `redirectUrl: \`${origin}/api/payments/return\``; `handler.test.ts:132` 기대값을 `"https://saju.example/api/payments/return"` 으로.
- `api/payments/return/route.ts`: `const locale = await getLocale();` 를 맨 앞에 두고, `go(...)` 에 넘기는 모든 경로를 `localePath(locale, …)` 로 감싼다 (`backTo`, `/login?next=…`, `/checkout/done?…`). 로그 접두사 `[/checkout/complete]` → `[/api/payments/return]`. `use-payment.ts`·`done/page.tsx` 의 `/checkout/complete` 주석도 새 경로로.

- [ ] **Step 8: 통과 확인**

Run: `npm run typecheck && npm test && npm run build`
Expected: 전부 PASS. build 로그에 `/[locale]` 라우트 트리와 `ƒ Proxy` 가 보인다.

- [ ] **Step 9: 커밋**

```bash
git add -A src/app src/lib/regions.ts
git commit -m "feat(i18n): 페이지를 app/[locale] 아래로 옮기고 레이아웃이 lang·폰트·제목을 언어별로 찍는다" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 6: `<Link>` 래퍼와 import 교체

**Files:**
- Create: `src/i18n/Link.tsx`
- Test: `src/i18n/Link.test.tsx`
- Modify: `eslint.config.mjs`
- Modify: `rg -l 'from "next/link"' src` 로 나오는 파일 전부 (32개)

**Interfaces:**
- Consumes: `localePath` (Task 1), `useLocale` (Task 4)
- Produces: `src/i18n/Link.tsx` (`"use client"`): `export type LinkProps = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };` `export function Link({ href, ...rest }: LinkProps)` — `<NextLink href={localePath(useLocale(), href)} {...rest} />`. `onNavigate` 등 나머지 prop 은 그대로 전달.

- [ ] **Step 1: `Link.test.tsx` 작성**

```tsx
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const p = vi.hoisted(() => ({ value: "/ja/home" }));
vi.mock("next/navigation", () => ({ usePathname: () => p.value }));
import { Link } from "./Link";

describe("Link", () => {
  it("내부 경로에 현재 언어 접두사를 붙인다", () => {
    expect(renderToStaticMarkup(<Link href="/report?profile=3">x</Link>)).toContain('href="/ja/report?profile=3"');
    expect(renderToStaticMarkup(<Link href="/">x</Link>)).toContain('href="/ja"');
  });
  it("api·외부·앵커·다른 접두사는 그대로", () => {
    expect(renderToStaticMarkup(<Link href="/api/auth/login/google">x</Link>)).toContain('href="/api/auth/login/google"');
    expect(renderToStaticMarkup(<Link href="https://x.example/">x</Link>)).toContain('href="https://x.example/"');
    expect(renderToStaticMarkup(<Link href="#top">x</Link>)).toContain('href="#top"');
    expect(renderToStaticMarkup(<Link href="/en/report">x</Link>)).toContain('href="/en/report"');
  });
  it("나머지 prop 을 전달한다", () => {
    expect(renderToStaticMarkup(<Link href="/home" className="a" aria-current="page">x</Link>)).toContain('class="a"');
  });
});
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/i18n/Link` → FAIL.

- [ ] **Step 3: `Link.tsx` 구현** — Interfaces 대로.

- [ ] **Step 4: ESLint 규칙**

`eslint.config.mjs` 의 배열에 추가:

```js
{
  files: ["src/**/*.{ts,tsx}"],
  ignores: ["src/i18n/Link.tsx"],
  rules: {
    "no-restricted-imports": ["error", { paths: [{ name: "next/link", message: "@/i18n/Link 를 쓴다 — 언어 접두사를 붙인다." }] }],
  },
},
```

Run: `npm run lint` → Expected: `next/link` import 가 있는 32개 파일에서 에러.

- [ ] **Step 5: import 교체**

32개 파일에서 `import Link from "next/link";` → `import { Link } from "@/i18n/Link";`. `AppBrand.tsx` 의 `ComponentProps<typeof Link>["onNavigate"]` 는 `LinkProps["onNavigate"]` 로. `<Link href={…}>` 의 href 가 `string` 이 아닌 곳이 있으면 typecheck 가 알려 준다(지금은 없다).

Run: `npm run lint && npm run typecheck && npm test` → PASS.

- [ ] **Step 6: 커밋**

```bash
git add -A src eslint.config.mjs
git commit -m "feat(i18n): Link 래퍼가 언어 접두사를 붙이고 next/link 직접 import 를 린트로 막는다" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 7: redirect · router.push · API 리디렉션에 접두사

**Files:**
- Modify: `src/lib/nav/next-param.ts`, `next-param.test.ts`
- Modify: `src/lib/auth/oauth.ts` (`safeNext`), `oauth.test.ts`, `src/lib/auth/callback.ts` (`CallbackDeps.locale`), `callback.test.ts`
- Modify: `src/app/api/auth/login/[provider]/route.ts`, `api/auth/callbacks/[provider]/route.ts`, `api/auth/review-login/route.ts`, `api/auth/logout/route.ts`, `api/payments/orders/_lib/handler.ts`
- Modify: `src/app/[locale]/flow/_lib/to-start-outcome.ts` (+ 호출처), 그리고 `rg -n "(redirect|router\.(push|replace))\(\s*[\`\"']/" src -g '!*.test.*'` 로 나오는 페이지·컴포넌트 전부 (약 30곳: `checkout/page.tsx`, `checkout/done/page.tsx`, `use-payment.ts`, `consult/page.tsx`, `consult/[id]/page.tsx`, `flow/_components/FlowConfirm.tsx`, `funnel/_hooks/useFunnelNav.ts`, `[locale]/page.tsx` 등)
- Create: `src/i18n/no-bare-paths.test.ts`

**Interfaces:**
- Consumes: `localePath`, `Locale` (Task 1), `getLocale`·`useLocale` (Task 4)
- Produces:
  - `next-param.ts`: `export function defaultNext(locale: Locale): string` = `localePath(locale, "/home")`. `export function safeNextPath(raw: string | undefined | null, locale: Locale): string` — 기존 검사 그대로, 기본값만 `defaultNext(locale)`. `DEFAULT_NEXT` 상수는 지운다. `loginHref(path)` 는 그대로(`<Link>` 가 접두사를 붙인다).
  - `oauth.ts`: `export function safeNext(next: string | null | undefined, origin: string, locale: Locale): string` — 기본값 `localePath(locale, "/home")`.
  - `callback.ts`: `CallbackDeps` 에 `locale: Locale` 추가. `redirectTo: safeNext(params.next, deps.origin, deps.locale)`.
  - API 라우트: 맨 앞에서 `const locale = await getLocale();`. 페이지로 가는 모든 `NextResponse.redirect(new URL(path, origin))` 의 `path` 를 `localePath(locale, path)` 로. 로그아웃은 `localePath(locale, "/")`.
  - `to-start-outcome.ts`: 함수들의 첫 인자에 `locale: Locale` 을 추가하고 `safeNextPath("/flow", locale)` 로. 만들어 내는 `href` 는 `<Link>` 로 렌더되므로 접두사 없이 둔다.
  - 서버 컴포넌트: `const { locale } = await params;` 뒤 `redirect(localePath(locale, "/home"))`. 클라이언트: `const locale = useLocale();` 뒤 `router.push(localePath(locale, …))`.

- [ ] **Step 1: `next-param.test.ts` 갱신**

`DEFAULT_NEXT` 를 `defaultNext("ko")` 로 바꾸고 모든 `safeNextPath(x)` 호출에 두 번째 인자 `"ko"` 를 넣는다. 추가:

```ts
it("기본값은 현재 언어의 /home 이다", () => {
  expect(safeNextPath(undefined, "ja")).toBe("/ja/home");
  expect(defaultNext("zh")).toBe("/zh/home");
});
```

`oauth.test.ts` 의 `safeNext(x, origin)` 호출에 `"ko"` 를 넣고 `/home` 기대값을 `/ko/home` 으로. `callback.test.ts` 의 deps 에 `locale: "ko"` 를 넣고 `"/home"` 기대값을 `"/ko/home"` 으로.

- [ ] **Step 2: `no-bare-paths.test.ts` 작성**

```ts
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(__dirname, "..");
const PATTERNS = [
  /\b(?:redirect|router\.push|router\.replace)\(\s*[`"']\/(?!api\/)/,
  /new URL\(\s*[`"']\/(?!api\/)/,
  /<a\s[^>]*href=[`"']\/(?!api\/)/,
];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== "i18n") walk(p, out); }
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

describe("언어 접두사 없는 내부 경로 리터럴", () => {
  it("redirect·push·replace·new URL·날 앵커에 없다 — localePath 를 쓴다", () => {
    const hits: string[] = [];
    for (const file of walk(ROOT)) {
      const src = readFileSync(file, "utf8");
      for (const re of PATTERNS) if (re.test(src)) hits.push(`${file.slice(ROOT.length)}: ${re}`);
    }
    expect(hits).toEqual([]);
  });
});
```

- [ ] **Step 3: 실패 확인** — `npx vitest run src/i18n/no-bare-paths src/lib/nav src/lib/auth` → FAIL (리터럴 목록과 시그니처 불일치).

- [ ] **Step 4: 구현** — Interfaces 대로 헬퍼 시그니처를 바꾸고, Step 3 의 실패 목록을 하나씩 `localePath` 로 바꾼다. `callback.ts` 의 promoted 분기(`/report?profile=…`, `/home?error=limit`)와 `review-login` 의 같은 분기도 `localePath(locale, …)`.

- [ ] **Step 5: 통과 확인** — `npm run typecheck && npm test && npm run lint` → PASS.

- [ ] **Step 6: 커밋**

```bash
git add -A src
git commit -m "feat(i18n): redirect·push·API 리디렉션이 언어 접두사를 명시한다" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 8: 언어 전환기

**Files:**
- Create: `src/components/LocaleSwitcher.tsx`
- Test: `src/components/LocaleSwitcher.test.tsx`
- Modify: `src/app/[locale]/_components/LandingNav.tsx`, `src/components/AppMenu.tsx`

**Interfaces:**
- Consumes: `LOCALES`, `switchLocalePath` (Task 1), `messages` from `@/i18n/messages/common` (Task 2), `useLocale` (Task 4), `Link` (Task 6)
- Produces: `export function LocaleSwitcher({ className }: { className?: string })` (`"use client"`). 안쪽 컴포넌트가 `usePathname()` 과 `useSearchParams()` 를 읽고, 바깥이 `<Suspense fallback={null}>` 로 감싼다(`useSearchParams` 의 요구). 렌더: `<nav aria-label={messages[locale].language}>` 안에 `LOCALES` 순서로 `<Link href={switchLocalePath(pathname + (search ? "?" + search : ""), l)} hrefLang={l} lang={l} aria-current={l === locale ? "true" : undefined}>{messages[l].localeName}</Link>`. 현재 언어는 `font-semibold text-slate-900`, 나머지 `text-slate-500 hover:text-slate-900`. 글자 크기 `text-[13px]`, 항목 사이 `gap-3`.

- [ ] **Step 1: `LocaleSwitcher.test.tsx` 작성**

```tsx
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("next/navigation", () => ({
  usePathname: () => "/ja/report",
  useSearchParams: () => new URLSearchParams("profile=3"),
}));
import { LocaleSwitcher } from "./LocaleSwitcher";

describe("LocaleSwitcher", () => {
  const html = renderToStaticMarkup(<LocaleSwitcher />);
  it("네 언어 링크가 현재 경로·쿼리를 유지한 채 접두사만 바꾼다", () => {
    expect(html).toContain('href="/ko/report?profile=3"');
    expect(html).toContain('href="/en/report?profile=3"');
    expect(html).toContain('href="/zh/report?profile=3"');
    expect(html).toContain('href="/ja/report?profile=3"');
  });
  it("각 언어 이름을 그 언어로 쓰고 현재 언어에 aria-current", () => {
    expect(html).toContain("日本語");
    expect(html).toContain("简体中文");
    expect(html).toMatch(/aria-current="true"[^>]*>日本語|日本語<\/a>/);
    expect(html).toContain('aria-label="言語"');
  });
});
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/components/LocaleSwitcher` → FAIL.

- [ ] **Step 3: 구현** — Interfaces 대로.

- [ ] **Step 4: 배치**

- `LandingNav.tsx`: `<nav>` 의 첫 자식으로 `<LocaleSwitcher className="mr-2 hidden md:flex" />`.
- `AppMenu.tsx`: 메뉴 패널(`role="menu"`) 맨 아래에 `<div className="mt-1.5 border-t border-slate-100 px-4 pt-2.5 pb-1"><LocaleSwitcher /></div>` 를 로그인 여부와 무관하게 추가.

- [ ] **Step 5: 통과 확인** — `npm run typecheck && npm test && npm run build` → PASS.

- [ ] **Step 6: 커밋**

```bash
git add src/components/LocaleSwitcher.tsx src/components/LocaleSwitcher.test.tsx "src/app/[locale]/_components/LandingNav.tsx" src/components/AppMenu.tsx
git commit -m "feat(i18n): 언어 전환기 — 랜딩 내비와 계정 메뉴" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 9: `users.locale`

**Files:**
- Create: `migrations/0058_users_locale.sql`
- Modify: `migrations/README.md` ("다음 번호는 0059 부터다.")
- Modify: `src/lib/auth/users.ts`, `users.test.ts`, `src/lib/auth/callback.ts`, `src/app/api/auth/review-login/route.ts`

**Interfaces:**
- Consumes: `Locale` (Task 1), `CallbackDeps.locale` (Task 7)
- Produces:
  - `0058_users_locale.sql`: `ALTER TABLE users ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'ko' CHECK (locale IN ('ko', 'ja', 'en', 'zh'));` (문장 하나)
  - `UpsertUserInput.locale?: Locale`. INSERT 컬럼 목록 끝에 `locale`, VALUES 에 `${input.locale ?? "ko"}`, `ON CONFLICT … DO UPDATE SET` 에 `locale = EXCLUDED.locale`. 바인딩 순서: `[provider, providerUserId, email, displayName, avatarUrl, locale]`.
  - `callback.ts`: `deps.upsert({ …, locale: deps.locale })`. `review-login`: `upsertUser({ …, locale })`.

- [ ] **Step 1: `users.test.ts` 갱신**

기존 두 `upsertUser` 테스트의 `values` 기대값 끝에 `"ko"` 를 붙이고 추가:

```ts
it("locale 을 저장하고 로그인마다 덮어쓴다", async () => {
  const { client, calls } = fakeClient([{ id: 1 }]);
  await upsertUser({ provider: "google", providerUserId: "g", locale: "ja" }, client);
  expect(calls[0].values.at(-1)).toBe("ja");
  expect(calls[0].sql).toContain("locale = EXCLUDED.locale");
});
```

`callback.test.ts` 에 upsert 가 받은 입력의 `locale` 이 `deps.locale` 과 같다는 기대를 한 줄 추가한다.

- [ ] **Step 2: 실패 확인** — `npx vitest run src/lib/auth` → FAIL.

- [ ] **Step 3: 구현** — 마이그레이션 파일, `users.ts`, `callback.ts`, `review-login`, README 번호.

- [ ] **Step 4: 통과 확인** — `npm run typecheck && npm test` → PASS.

- [ ] **Step 5: 개발 DB 에 적용**

Run: `npm run db:migrate`
Expected: `0058_users_locale.sql` 적용 로그. (메모리: 워크트리들이 개발 DB 를 공유한다. 이 마이그레이션은 컬럼 추가 + 기본값이라 다른 브랜치를 깨지 않는다.)

- [ ] **Step 6: 커밋**

```bash
git add migrations/0058_users_locale.sql migrations/README.md src/lib/auth src/app/api/auth/review-login/route.ts
git commit -m "feat(i18n): users.locale — 로그인 때 현재 언어를 적는다" -m "Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 10: 실기기 확인

**Files:** 없음 (검증만). 고칠 것이 나오면 해당 Task 의 파일로 돌아가 고치고 그 Task 의 커밋 메시지 형식으로 커밋한다.

- [ ] **Step 1: dev 서버로 proxy 동작**

`preview_start` 로 dev 서버를 열고 아래를 확인한다 (`read_network_requests` 로 상태 코드, `read_page` 로 `html[lang]`):

| 방문 | 기대 |
|---|---|
| `/` (쿠키 없음, 로컬이라 국가 헤더 없음, 브라우저 언어 ko) | 302 → `/ko`, `<html lang="ko">`, 응답에 `Set-Cookie: locale=ko` |
| `/ja` | 200, `lang="ja"`, 서비스명 "Project Saju", Pretendard JP 링크 |
| `/report` (쿠키 `ja`) | 301 → `/ja/report` |
| `/zh/funnel?step=name` → 다음 단계 버튼 | URL 이 `/zh/funnel?step=…` 로 이어짐 |
| `/en` 랜딩에서 "로그인" | `/en/login` |
| `/en/login` 에서 Google 로그인 → 콜백 | `/en/home` 또는 `/en/report?profile=…` 로 복귀 |
| 전환기에서 日本語 → 한국어 | `/ja/…` → `/ko/…`, 같은 경로·쿼리 |
| `/ko/map/<share>` 를 새 시크릿 창에서 | 200, 접두사 유지 |
| `/api/saju` 를 `x-locale: en` 헤더로 호출 (쿠키 `ko`) | 서버 로그 또는 임시 `console.log(await getLocale())` 로 `ko` 확인 뒤 로그 제거 |

- [ ] **Step 2: 모바일 폭**

`resize_window` mobile 로 `/ja` 랜딩: 전환기가 `md` 미만에서 숨고(내비 폭 넘침 없음), 계정 메뉴 안의 전환기는 보인다. 스크린샷 한 장.

- [ ] **Step 3: 전체 검증**

Run: `npm run lint && npm run typecheck && npm test && npm run build`
Expected: 전부 PASS. 통과하면 `superpowers:finishing-a-development-branch` 로 넘어간다.
