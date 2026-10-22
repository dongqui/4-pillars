# D2 — 국가·지역 이름 네 언어 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `src/lib/countries.ts` 의 248개국과 `src/lib/regions.ts` 의 KR·JP·US·CN 148개 지역이 ko·ja·en·zh 네 언어 라벨을 가지고, 콤보박스 검색·정렬이 그 언어 이름을 따른다.

**Architecture:** 사전(`src/i18n/messages`)이 아니라 데이터 모듈 안에 둔다 — 양이 크고 검색이 데이터와 같은 자리여야 한다(스펙 §2 "P2 가 바꾼 파일"). 나라는 `COUNTRY_KO` 곁에 같은 키 집합의 `COUNTRY_JA`·`COUNTRY_ZH` 를 두고 en 은 지금처럼 패키지 영어명을 쓴다. 지역은 `ko`+`native` 두 칸을 `label: Record<Locale, string>` 하나로 바꾼다. 키 일치·네 언어 존재는 테스트가 잠근다.

**Tech Stack:** TypeScript, vitest, `countries-and-timezones`, `Intl` `localeCompare`.

**Spec:** `docs/superpowers/specs/2026-10-20-ui-copy-i18n-design.md` §2 "P2 가 바꾼 파일", 브리프 `docs/superpowers/plans/2026-10-21-ui-copy-i18n-briefs.md` "모든 세션에 공통"·"D2".

## Global Constraints

- 고치는 파일은 `src/lib/countries.ts`·`src/lib/regions.ts`·그 테스트·`src/components/country-combobox-logic.ts`(+테스트)뿐. `CountryCombobox.tsx`·`BirthPlaceStep.tsx`·`ReviewStep.tsx` 는 A 의 파일 — 건드리지 않고, 지금 호출 모양(`listCountries()`, `countryLabel(code, locale)`, `regionLabel(r, locale)`, `filterCountries(list, q, locale)`)을 유지한다.
- ko 값은 지금 그대로(한 글자도 다듬지 않는다). ja 는 일본어 통용 표기(カタカナ 국명, 都道府県 는 현지 표기), zh 는 간체. 빈 문자열 금지.
- `COUNTRY_JA`·`COUNTRY_ZH` 의 키 집합 = `COUNTRY_KO` 의 키 집합 = 패키지 `getAllCountries()` 의 248개 코드.
- 두 파일은 `src/i18n/no-hangul-in-ui.test.ts` 의 `PERMANENT` 에 이미 있다 — 그대로 둔다. `PENDING`·`NAMESPACES` 에 D2 몫은 없다.
- 커밋: `feat(i18n): 한국어 한 줄` + `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`. 머지하지 않는다.
- Bash 샌드박스: 소스는 Write/Edit 도구로 쓴다(PowerShell 은 한글을 깨뜨리고, heredoc 은 샌드박스가 거부한다). `python3` 없음.

## Review Focus

1. **ja/zh 화면에서 목록 순서** — `listCountries()` 는 한국어순으로 캐시된다. 일본어 화면에 그 순서가 그대로 나오면 사용자에겐 무순서다. `filterCountries` 가 결과를 그 언어 이름순으로 돌려준다(Task 2 테스트).
2. **모르는 코드** — `countryLabel("XX", "ja")` 는 코드 그대로, 어느 언어에서도 throw 하지 않는다(Task 1 테스트).
3. **콤보박스 검색이 영어로도 걸려야 한다** — ja 화면에서 "korea" 를 치는 사용자. 라벨 외에 `label.en` 과 코드 매칭을 유지한다(Task 2 테스트).
4. **지역 라벨 누락** — 148개 중 하나라도 어느 언어가 비면 그 칸이 빈 버튼이 된다. 전 지역·전 언어 비어 있지 않음을 테스트로 잠근다(Task 3).
5. **중국 지역의 동음 두 성(山西·陕西)** — ko 는 괄호로 가른다. en 은 `Shanxi`/`Shaanxi`, ja·zh 는 한자가 다르므로 그대로. 테스트가 두 성의 네 언어 라벨이 서로 다름을 본다(Task 3).

---

### Task 1: `countries.ts` — `COUNTRY_JA`·`COUNTRY_ZH` 와 네 언어 `countryLabel`

**Files:**
- Modify: `src/lib/countries.ts`
- Test: `src/lib/countries.test.ts`

**Interfaces:**
- Produces:
  - `export const COUNTRY_JA: Record<string, string>`, `export const COUNTRY_ZH: Record<string, string>` — `COUNTRY_KO` 와 같은 248개 키.
  - `export function countryLabel(code: string, locale: Locale): string` — ko/ja/zh 는 각 표, en 은 `getCountry(code)?.name`, 모르는 코드는 `code`.
  - `export interface CountryEntry { code: string; label: Record<Locale, string> }` — `en`·`ko` 필드는 없어진다.
  - `export function listCountries(): CountryEntry[]` — 시그니처·캐시·한국어순 정렬·HM 제외 그대로, 원소 모양만 바뀐다.

- [ ] **Step 1: 실패하는 테스트를 쓴다** (`src/lib/countries.test.ts`)

기존 "countryLabel: ko 는 한국어, 나머지는 영어" 와 "listCountries: …" 의 `toEqual({ code: "KR", en: …, ko: … })` 를 아래로 바꾸고, 키 일치 테스트를 더한다.

```ts
import { COUNTRY_JA, COUNTRY_KO, COUNTRY_ZH, /* … */ } from "./countries";
import { LOCALES } from "@/i18n/locales";

it("COUNTRY_JA·COUNTRY_ZH 는 COUNTRY_KO 와 같은 키 집합이고 빈 값이 없다", () => {
  const koKeys = Object.keys(COUNTRY_KO).sort();
  for (const [name, table] of [["JA", COUNTRY_JA], ["ZH", COUNTRY_ZH]] as const) {
    expect(Object.keys(table).sort(), name).toEqual(koKeys);
    expect(Object.entries(table).filter(([, v]) => v.trim() === ""), name).toEqual([]);
  }
});

it("countryLabel: 네 언어 — en 은 패키지 영어명, 모르는 코드는 코드 그대로", () => {
  expect(countryLabel("GB", "ko")).toBe("영국");
  expect(countryLabel("GB", "ja")).toBe("イギリス");
  expect(countryLabel("GB", "en")).toBe("United Kingdom");
  expect(countryLabel("GB", "zh")).toBe("英国");
  for (const l of LOCALES) expect(countryLabel("XX", l)).toBe("XX");
});

it("listCountries: 전부 들어 있고 한국어 이름순, 원소는 네 언어 라벨을 든다", () => {
  // … 길이·정렬 단언은 그대로 (`c.ko` → `c.label.ko`)
  expect(list.find((c) => c.code === "KR")).toEqual({
    code: "KR",
    label: { ko: "대한민국", ja: "韓国", en: "South Korea", zh: "韩国" },
  });
});
```

- [ ] **Step 2: 실패를 확인한다**

Run: `npx vitest run src/lib/countries.test.ts`
Expected: FAIL — `COUNTRY_JA` 가 undefined, `countryLabel("GB","ja")` 가 "United Kingdom".

- [ ] **Step 3: 구현** (`src/lib/countries.ts`)

`COUNTRY_KO` 바로 아래에 같은 순서(5개씩 한 줄)로 `COUNTRY_JA`, `COUNTRY_ZH` 248개. `countryLabel` 은 `switch (locale)` 로 세 표 + en. `CountryEntry` 를 `{ code, label }` 로, `listCountries` 의 map 은 `label: { ko: COUNTRY_KO[id] ?? id, ja: COUNTRY_JA[id] ?? id, en: c.name, zh: COUNTRY_ZH[id] ?? id }`, 정렬은 `a.label.ko.localeCompare(b.label.ko, "ko")`. 파일 머리 주석의 "ja·zh 이름은 P3 가 붙인다", `countryLabel` 주석의 "P3 가 … 전까지" 를 지운다.

- [ ] **Step 4: 통과를 확인한다**

Run: `npx vitest run src/lib/countries.test.ts`
Expected: PASS (전부). `src/components/country-combobox-logic.test.ts` 는 이 시점에 타입 오류로 깨진다 — Task 2 가 고친다.

- [ ] **Step 5: 커밋**

```bash
git add src/lib/countries.ts src/lib/countries.test.ts
git commit -m "feat(i18n): 국가 이름 ja·zh 표와 네 언어 countryLabel"
```

---

### Task 2: 콤보박스 검색 — 그 언어 이름으로 매칭, 그 언어 이름순

**Files:**
- Modify: `src/components/country-combobox-logic.ts`
- Test: `src/components/country-combobox-logic.test.ts`

**Interfaces:**
- Consumes: Task 1 의 `CountryEntry { code; label: Record<Locale,string> }`.
- Produces: `export function filterCountries(list: CountryEntry[], q: string, locale: Locale): CountryEntry[]` — 시그니처 그대로. 매칭은 `label[locale]`·`label.en` 부분 일치, 코드 완전 일치. **결과는 `label[locale]` 의 `localeCompare(…, locale)` 순** (빈 검색어도 포함 — 캐시된 목록은 한국어순이라 ja·zh 화면에선 여기서 다시 세운다).

- [ ] **Step 1: 실패하는 테스트를 쓴다**

픽스처를 `label` 모양으로 바꾸고 둘을 더한다.

```ts
const list: CountryEntry[] = [
  { code: "GH", label: { ko: "가나", ja: "ガーナ", en: "Ghana", zh: "加纳" } },
  { code: "KR", label: { ko: "대한민국", ja: "韓国", en: "South Korea", zh: "韩国" } },
  { code: "GB", label: { ko: "영국", ja: "イギリス", en: "United Kingdom", zh: "英国" } },
];

it("그 언어 이름으로 걸린다 — ja 화면에서 イギリス, zh 화면에서 英国", () => {
  expect(filterCountries(list, "イギリス", "ja").map((c) => c.code)).toEqual(["GB"]);
  expect(filterCountries(list, "英国", "zh").map((c) => c.code)).toEqual(["GB"]);
  expect(filterCountries(list, "영국", "ja")).toEqual([]);
});

it("결과는 그 언어 이름순 — 목록은 한국어순으로 캐시돼 있어도", () => {
  expect(filterCountries(list, "", "en").map((c) => c.code)).toEqual(["GH", "KR", "GB"]);
  expect(filterCountries(list, "", "ja").map((c) => c.code)).toEqual(["GB", "GH", "KR"]);
});
```

(ja 순서: イギリス < ガーナ < 韓国 — 가나 순으로 카타카나가 한자보다 앞.)

- [ ] **Step 2: 실패를 확인한다**

Run: `npx vitest run src/components/country-combobox-logic.test.ts`
Expected: FAIL — ja 검색이 빈 배열, 순서가 입력 순서.

- [ ] **Step 3: 구현** (`src/components/country-combobox-logic.ts`)

`countryLabel` import 를 버리고 `c.label[locale]`·`c.label.en` 을 본다. 필터 뒤 `[...].sort((a, b) => a.label[locale].localeCompare(b.label[locale], locale))`. 주석에 순서 규칙을 적는다.

- [ ] **Step 4: 통과를 확인한다**

Run: `npx vitest run src/components/country-combobox-logic.test.ts src/lib/countries.test.ts`
Expected: PASS.

- [ ] **Step 5: 커밋**

```bash
git add src/components/country-combobox-logic.ts src/components/country-combobox-logic.test.ts
git commit -m "feat(i18n): 국가 콤보박스 검색·정렬이 화면 언어 이름을 따른다"
```

---

### Task 3: `regions.ts` — `label: Record<Locale, string>` 과 네 언어 `regionLabel`

**Files:**
- Modify: `src/lib/regions.ts`
- Test: `src/lib/regions.test.ts`

**Interfaces:**
- Produces:
  - `export interface Region { id: string; label: Record<Locale, string>; tz: string; lon: number }` — `ko`·`native` 필드는 없어진다.
  - `export function regionLabel(r: Region, locale: Locale): string` → `r.label[locale]`.
  - 그 외(`getRegions`, `findRegion`, `resolveBirthPlace`, `DEFAULT_REGION_ID`, `localeToCountry`, `BirthPlaceInput`) 변화 없음.

- [ ] **Step 1: 실패하는 테스트를 쓴다**

"regionLabel: ko 는 한국어, 나머지는 현지 표기" 를 아래로 바꾸고 둘을 더한다.

```ts
it("모든 지역이 네 언어 라벨을 비어 있지 않게 가진다", () => {
  for (const c of REGION_COUNTRIES) for (const r of getRegions(c)) for (const l of LOCALES) {
    expect(r.label[l]?.trim(), `${c}/${r.id}/${l}`).toBeTruthy();
  }
});

it("regionLabel: 네 언어", () => {
  const ny = findRegion("US", "ny")!;
  expect([ny.label.ko, ny.label.ja, ny.label.en, ny.label.zh]).toEqual(["뉴욕", "ニューヨーク", "New York", "纽约"]);
  const tokyo = findRegion("JP", "tokyo")!;
  expect(regionLabel(tokyo, "ko")).toBe("도쿄");
  expect(regionLabel(tokyo, "ja")).toBe("東京都");
  expect(regionLabel(tokyo, "en")).toBe("Tokyo");
  expect(regionLabel(tokyo, "zh")).toBe("东京都");
  expect(regionLabel(findRegion("KR", "seoul")!, "ja")).toBe("ソウル");
  expect(regionLabel(findRegion("CN", "beijing")!, "en")).toBe("Beijing");
});

it("산시(山西)·산시(陕西)는 네 언어 모두 서로 다르다", () => {
  const a = findRegion("CN", "shanxi")!, b = findRegion("CN", "shaanxi")!;
  for (const l of LOCALES) expect(a.label[l], l).not.toBe(b.label[l]);
  expect(a.label.en).toBe("Shanxi"); expect(b.label.en).toBe("Shaanxi");
});
```

- [ ] **Step 2: 실패를 확인한다**

Run: `npx vitest run src/lib/regions.test.ts`
Expected: FAIL — `r.label` 이 undefined.

- [ ] **Step 3: 구현** (`src/lib/regions.ts`)

각 지역을 `{ id, label: { ko, ja, en, zh }, lon, tz }` 로. KR: ja 카타카나·한자(ソウル·釜山·大邱·仁川·光州·大田·蔚山·世宗·京畿·江原·忠北·忠南·全北·全南·慶北·慶南·済州), en 로마자(Seoul, Busan, …, Gyeonggi, Gangwon, Chungbuk …), zh 간체(首尔·釜山·大邱·仁川·光州·大田·蔚山·世宗·京畿·江原·忠北·忠南·全北·全南·庆北·庆南·济州). JP: ja 는 지금 `native`, en 로마자 도도부현 이름(접미사 없이 Tokyo, Hokkaido, Osaka …), zh 간체(東京都→东京都, 県→县). US: en 은 지금 `native`, ja 카타카나 주 이름, zh 간체 통용 주 이름. CN: zh 는 지금 `native`, en 핀인(Shanxi/Shaanxi, Inner Mongolia, Tibet, Hong Kong, Macau), ja 는 일본 한자 표기(北京·内モンゴル·チベット·香港·マカオ). `regionLabel` 은 `r.label[locale]`; 주석의 "P3 가 … 전까지" 와 `Region` 필드 주석을 고친다.

- [ ] **Step 4: 통과를 확인한다**

Run: `npx vitest run src/lib/regions.test.ts`
Expected: PASS.

- [ ] **Step 5: 커밋**

```bash
git add src/lib/regions.ts src/lib/regions.test.ts
git commit -m "feat(i18n): 지역 라벨을 네 언어 Record 로, regionLabel 이 화면 언어를 돌려준다"
```

---

### Task 4: 전체 검증과 화면 확인

**Files:** 없음(검증만). `.env.local` 은 메인 체크아웃 `C:\Users\kimwi\OneDrive\Desktop\dev\4-pillars\.env.local` 을 워크트리 루트로 복사(추적되지 않는 파일, 커밋하지 않는다).

- [ ] **Step 1: lint·typecheck·test**

Run: `npm run lint`, `npm run typecheck`, `npm run test`
Expected: 셋 모두 오류 0. `no-hangul-in-ui.test.ts` 가 `countries.ts`·`regions.ts` 를 PERMANENT 로 허용하므로 통과.

- [ ] **Step 2: 화면**

`preview_start {name: "saju-dev"}` → `/ja/funnel?step=birthplace`: 기본 나라 日本, 지역 목록이 都道府県 일본어, 국가 콤보박스를 열어 "イギリス" 검색 → 1건. `/zh/funnel?step=birthplace`: 中国 + 간체 성 이름. 스크린샷을 남긴다.

- [ ] **Step 3: 계획 문서 커밋**

```bash
git add docs/superpowers/plans/2026-10-22-ui-copy-i18n-d2-countries-regions.md
git commit -m "docs(i18n): D2 국가·지역 이름 계획"
```

- [ ] **Step 4: 회신** — 브랜치 이름 `claude/dreamy-yonath-d53bc0`, "common 후보" 없음, A 에 알릴 것: `CountryEntry` 의 `en`·`ko` → `label`, `Region` 의 `ko`·`native` → `label`.
