# P3 UI 카피 i18n — A 단계 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 병렬 세션이 기댈 틀(공통 사전·용어표·검사 테스트·엔진 어댑터 스텁)을 굳히고, 랜딩 → 퍼널 → 리빌 → 리포트와 공용 컴포넌트를 네 언어 사전으로 옮긴다.

**Architecture:** P1 의 네임스페이스 패턴(`ko.ts` 기준 타입, `ja/en/zh: typeof ko`, `index.ts` 의 `t(locale)`)을 그대로 복제한다. 화면 컴포넌트는 `useLocale()`/`params.locale` 로 언어를 얻어 네임스페이스를 직접 import 한다. 표시 문자열을 만드는 순수 모듈은 `locale` 을 첫 인자로 받는다. 엔진은 한국어 키로 그대로 돌고, `saju`·`characters`·`relations` 어댑터가 화면 직전에 표시명만 바꾼다(이번 단계는 ko 값 + 비-ko 는 ko 폴백 스텁).

**Tech Stack:** Next.js 16 app router, TypeScript, vitest(node 환경, `renderToStaticMarkup`), 외부 i18n 라이브러리 없음.

**Spec:** `docs/superpowers/specs/2026-10-20-ui-copy-i18n-design.md` (§1 문체·용어표, §3 사전 구조, §4 읽는 방식, §6 테스트). B1·B2·B3·D1·D2·C 는 이 계획 밖이다 — 각자 §5 의 규칙으로 자기 계획을 쓴다.

## Global Constraints

- ko 사전 값은 **지금 화면의 문구 그대로**. 한 글자도 다듬지 않는다 (스펙 안티목표).
- ja 는 です・ます, en 은 과장 없는 2인칭, zh 는 간체·你. 길이는 ko 의 1.3배 이하, 버튼·칩은 1.0배 목표.
- 사주 용어는 `common.terms` 의 값과 같아야 한다 (§1 용어표). 간지 글자는 ko 한글, 나머지 한자.
- 서비스명은 ja·zh 에서 "Project Saju" (P1 common 그대로). 바꾸지 않는다.
- `Intl`·`toLocaleString` 금지. 날짜·시각은 `src/i18n/format.ts`.
- 템플릿 리터럴로 문장을 조립하지 않는다. 보간은 사전 값이 함수다. 빈 문자열 금지, 없는 줄은 `null`.
- `next/link` 직접 import 금지 (`src/i18n/Link`). `redirect`·`router.push` 는 `localePath` (기존 `no-bare-paths.test.ts`).
- 엔진 타입·한글 리터럴 키·DB·API 와이어 값은 바꾸지 않는다. 단 `support` 옵션 와이어는 §4 대로 재료만 싣는다(Task 8).
- 접근성 문구(`aria-label`·`title`·`alt`·`placeholder`)도 사전이다.
- 주석·테스트명은 한국어 그대로. 커밋은 `feat(i18n): 한국어 한 줄` + `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.
- 환경: Bash 샌드박스가 복합 git 명령·xargs·변수 인자 sed 를 거부한다. git 은 단순 명령으로 나누고 경로는 리터럴. PowerShell 로 소스를 쓰지 않는다(한글 깨짐).
- 손대지 않는 것: `(legal)/**`, 프롬프트·레지스트리 지시문(`heading` 제외), `DECISION_AXES`·`WORK_AXES` 라벨, `formatWon`·`TICKET_PRICE_LABEL`·`packageOrderName`(P5), `map/_data/mock-people.ts`, 픽스처.

## Review Focus

1. **이름이 빈 사용자**: 퍼널 `GenderStep`·`CalculatingScreen`·리빌 `Reveal` 의 "{이름}님의" 가 이름 없을 때 "당신의" 로 떨어지는 분기 — 네 언어 모두 함수 값이 빈 이름을 받아 자연스러운 문장을 돌려줘야 한다 (Task 9 테스트).
2. **ja·zh 에서 ko 와 같은 한자 값**: 비-ko 사전의 "한글 없음" 검사가 한자(`甲`·`五行`)를 통과시켜야 한다. `\p{Hangul}` 만 보고 `\p{Han}` 은 보지 않는다 (Task 1 테스트).
3. **허용 목록의 경로 구분자**: 잔존 검사가 Windows(`\`)와 POSIX(`/`) 어느 쪽에서 돌아도 같은 파일을 허용해야 한다 (Task 2 테스트).
4. **ko 외 언어의 캐릭터 카드**: 스텁 상태에서도 `characterView("ja", c)` 가 **같은 모양**의 객체를 돌려줘 카드가 깨지지 않아야 한다. 값은 ko 폴백 (Task 4 테스트).
5. **리포트 잠긴 섹션 목록**: `paidSectionHeadings(locale)` 의 순서·개수가 레지스트리 선언 순서와 같아야 한다 — 사전으로 옮기며 순서를 잃기 쉽다 (Task 10 테스트).

---

## 파일 구조

새로 만드는 것:

```
src/i18n/messages/
  parity.ts                 expectParity() 추가
  no-hangul.test.ts         비-ko 사전 한글 없음
  common/{ko,ja,en,zh}.ts   terms 용어표 + 공용 낱말 추가
  landing/  menu/  support/  loading/  picker/  country/  funnel/  reveal/  report/
  saju/  characters/  relations/          (어댑터 스텁: index.ts 가 어댑터 함수를 내보낸다)
src/i18n/no-hangul-in-ui.test.ts         화면 코드 잔존 검사 + 허용 목록
src/i18n/format.ts                        formatYearMonth 추가
```

고치는 것(요지): 랜딩 `_components/*`·`_lib/catalog.ts`, 퍼널 `_components/**`·`_lib/date.ts`, 리빌 `Reveal.tsx`, 리포트 `_components/*`·`_lib/{evidence,to-meta}.ts`·`_hooks/use-unlock.ts`, `src/app/api/saju/_lib/sections/derive.ts`, 공용 컴포넌트 `AppMenu`·`SupportDialog`·`LoadingScreen`·`loading/presets.ts`·`PersonPicker`·`CharacterCard`·`BrandLogo`·`CountryCombobox`·`TimeZoneSelect`·`wheel-picker/PickerSheet`, `src/lib/{profiles/option.ts, auth/display-name.ts, support/{types,store}.ts, countries.ts}`.

각 네임스페이스 폴더의 모양은 `src/i18n/messages/common/` 과 같다: `ko.ts`(`as const` 없음) · `ja.ts`/`en.ts`/`zh.ts`(`export const ja: typeof ko = {…}`) · `index.ts`(`messages: Record<Locale, typeof ko>`, `t(locale)`) · `<ns>.test.ts`(`expectParity`).

---

### Task 1: 사전 검사 헬퍼와 용어표

**Files:**
- Modify: `src/i18n/messages/parity.ts`
- Create: `src/i18n/messages/no-hangul.test.ts`
- Modify: `src/i18n/messages/common/{ko,ja,en,zh}.ts`
- Test: `src/i18n/messages/parity.test.ts`, `src/i18n/messages/common.test.ts`(없으면 만든다)

**Interfaces:**
- Produces: `expectParity(messages: Record<Locale, Record<string, unknown>>): void` — 네 언어의 `keyTree` 가 ko 와 같고 `emptyLeaves` 가 비었음을 `expect` 로 단정한다. 모든 네임스페이스 테스트가 이것 하나를 부른다.
- Produces: `hangulLeaves(obj): string[]` — 리프 문자열(함수는 대표 인자로 호출한 결과 포함하지 않는다; 함수 리프는 건너뛴다)에 `\p{Hangul}` 이 있는 경로 목록.
- Produces: `common.terms` — §1 용어표의 키: `saju, chart, dayMaster, pillars: { day, year, month, hour }, stems, branches, fiveElements, elements: { 목, 화, 토, 금, 수 }, yinYang: { 음, 양 }, tenGods, tenGod: { 비견, …, 정인 }, tenGodGroup: { 비겁, 식상, 재성, 관성, 인성 }, daeun, sewun, yongsin, ipchun, calendar: { solar, lunar, leapMonth }, tie: { 육합, 충 }, ticket, report, match, map, consult, flow`. 한글 리터럴 키(`목`·`비견`…)는 엔진 타입과 같은 글자라 `Record<Element, string>` 처럼 타입을 붙인다.
- Produces: common 공용 낱말: `confirm, cancel, save, delete, login, logout, start, free, member`(“회원” 폴백), `tickets: (n: number) => string`(“이용권 n장”), `unknownTime`(“시간 모름”), `birthLabel: (date: string, time: string | null) => string`(“{date} · {time}” / “{date} · 시간 모름”).

- [ ] **Step 1: parity 테스트에 `expectParity`·`hangulLeaves` 케이스를 쓴다**

```ts
it("expectParity 는 키가 빠진 언어에서 던진다", () => {
  expect(() => expectParity({ ko: { a: "1" }, ja: {}, en: { a: "1" }, zh: { a: "1" } })).toThrow();
});
it("hangulLeaves 는 한글 리프만 고르고 한자는 통과시킨다", () => {
  expect(hangulLeaves({ a: "甲", b: { c: "갑", d: () => "x" } })).toEqual(["b.c"]);
});
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/i18n/messages/parity.test.ts` → `expectParity is not a function`

- [ ] **Step 3: `parity.ts` 에 두 함수 구현** (`expectParity` 는 vitest 의 `expect` 를 import 한다 — 테스트 전용 헬퍼임을 파일 주석에 적는다)

- [ ] **Step 4: `no-hangul.test.ts` 작성** — `src/i18n/messages/*/index.ts` 를 `import.meta.glob` 이 아니라 **명시 import 목록**으로 들고(네임스페이스가 늘면 여기 한 줄 추가; 누락은 Task 2 의 잔존 검사가 아니라 리뷰가 잡는다), `ja`·`en`·`zh` 마다 `hangulLeaves(messages[l])` 이 `[]` 임을 단정. 스텁 네임스페이스(`saju`·`characters`·`relations`)는 `it.todo("D1 이 채우면 it 으로")`.

- [ ] **Step 5: `common/ko.ts` 에 `terms` 와 공용 낱말 추가, ja·en·zh 채우기** — 값은 §1 용어표 그대로. `tickets(n)`: ko `이용권 ${n}장`, ja `チケット${n}枚`, en `${n} ticket(s)` 가 아니라 `n === 1 ? "1 ticket" : \`${n} tickets\``, zh `${n}张使用券`.

- [ ] **Step 6: `common.test.ts` 가 `expectParity(messages)` 를 쓰게 쓰거나 고친다**

- [ ] **Step 7: 통과 확인** — `npx vitest run src/i18n/messages` → 전부 PASS, `no-hangul` 의 todo 3개

- [ ] **Step 8: 커밋** — `feat(i18n): 사전 검사 헬퍼·비-ko 한글 검사·common 용어표`

---

### Task 2: 화면 코드 한글 잔존 검사

**Files:**
- Create: `src/i18n/no-hangul-in-ui.test.ts`

**Interfaces:**
- Produces: 허용 목록 상수 `ALLOWED: readonly string[]` — POSIX 구분자의 저장소 상대 경로. 폴더는 끝에 `/`. 영구 항목(스펙 §6)과 단계별 항목을 주석으로 가른다.

- [ ] **Step 1: 테스트 작성** — `src/app/[locale]`·`src/components`·`src/lib` 를 걸어(`no-bare-paths.test.ts` 의 `walk` 와 같은 꼴, `.test.`·`.fixture.` 제외), 각 파일을 읽어 주석을 벗긴 뒤(`/* … */` 블록, `//` 줄, JSX `{/* … */}`) `\p{Hangul}` 이 남으면 실패. 경로는 `replaceAll("\\", "/")` 로 정규화한 뒤 `ALLOWED` 와 비교(`startsWith` 로 폴더). 실패 메시지에 파일과 첫 한글 줄을 적는다. 두 번째 케이스: `ALLOWED` 의 항목이 실제로 존재하고 **아직 한글이 있어야** 한다 — 옮긴 뒤 목록에서 지우는 걸 잊으면 여기서 걸린다(영구 항목은 제외).

- [ ] **Step 2: 실행해 지금 실패하는 파일 전부를 `ALLOWED` 에 넣는다** — 영구: `src/app/[locale]/(legal)/`, `src/app/[locale]/map/_data/mock-people.ts`, `src/lib/saju-core/`, `src/lib/consultations/`, `src/lib/matches/relation-copy.ts`, `src/lib/matches/relation-types.ts`, `src/lib/payments/`, `src/lib/db.ts`, `src/lib/redis.ts`, `src/lib/auth/`(display-name.ts 제외 — Task 3 가 옮긴다), `src/lib/drafts/`, 그리고 `throw new Error` 만 있는 `*/store.ts` 들. 단계별: 나머지 전부(A 가 이 계획에서 지우고, B·D 가 자기 것을 지운다).

- [ ] **Step 3: 통과 확인** — `npx vitest run src/i18n/no-hangul-in-ui.test.ts` → PASS

- [ ] **Step 4: 커밋** — `test(i18n): 화면 코드 한글 잔존 검사 — 허용 목록은 단계마다 줄어든다`

---

### Task 3: 라우트 밖 공용 문구 — 표시 이름 폴백·생년월일 라벨·포맷터

**Files:**
- Modify: `src/lib/auth/display-name.ts`, `src/lib/profiles/option.ts`, `src/i18n/format.ts`
- Modify(호출부, 인자만): `resolveDisplayName` 9곳(`src/app/[locale]/{flow,consult,report,home,match}/**/page.tsx`, `src/app/api/payments/orders/_lib/handler.ts`), `birthLabelOf`/`toPersonOption` 2곳(`src/app/[locale]/flow/page.tsx`, `match/_lib/to-person-option.ts`)
- Test: `src/lib/auth/display-name.test.ts`, `src/lib/profiles/option.test.ts`, `src/i18n/format.test.ts`

**Interfaces:**
- Produces: `resolveDisplayName(user, locale: Locale): string` — 폴백은 `t(locale).member`.
- Produces: `birthLabelOf(locale: Locale, profile): string`, `toPersonOption(locale: Locale, profile): PersonOption` — 날짜는 `formatDate(locale, …)`, 시각은 `formatTime(locale, …)`, 조립은 `common.birthLabel`.
- Produces: `formatYearMonth(locale, { y, m }): string` — ko `2027년 2월`, ja·zh `2027年2月`, en `February 2027`. (B3 의 흐름 기간 문구가 쓴다. B 는 `format.ts` 를 못 고치므로 여기서 미리 둔다.)

- [ ] **Step 1: 테스트** — `display-name.test.ts`: `resolveDisplayName(null, "en")` 이 `t("en").member`; `option.test.ts`: `birthLabelOf("ko", {birth: 1990-04-05, time: 07:20})` 이 `"1990년 4월 5일 · 오전 7:20"`, 시간 없으면 `"1990년 4월 5일 · 시간 모름"`, `"en"` 이면 `"April 5, 1990 · 7:20 AM"`; `format.test.ts`: `formatYearMonth` 네 언어.
- [ ] **Step 2: 실패 확인** — `npx vitest run src/lib/auth/display-name.test.ts src/lib/profiles/option.test.ts src/i18n/format.test.ts`
- [ ] **Step 3: 구현 + 호출부 11곳에 `locale` 인자 추가** (페이지는 `params.locale`, orders 핸들러는 deps 에 `locale` 을 받아 route 가 `localeFromHeaders` 로 넘긴다)
- [ ] **Step 4: 통과 + `npm run typecheck`**
- [ ] **Step 5: `ALLOWED` 에서 `src/lib/auth/display-name.ts`, `src/lib/profiles/option.ts` 제거, 잔존 검사 통과**
- [ ] **Step 6: 커밋** — `feat(i18n): 표시 이름 폴백·생년월일 라벨이 언어를 받는다, formatYearMonth`

---

### Task 4: 엔진 어댑터 스텁 — `saju` · `characters` · `relations`

**Files:**
- Create: `src/i18n/messages/saju/{ko,ja,en,zh,index}.ts` + `saju.test.ts`
- Create: `src/i18n/messages/characters/{…}` + `characters.test.ts`
- Create: `src/i18n/messages/relations/{…}` + `relations.test.ts`

**Interfaces (D1 이 값을 채우고 B 가 호출한다 — 시그니처 고정):**
- `saju/index.ts`: `stemName(locale, stem: Stem)`, `branchName(locale, branch: Branch)`, `elementName(locale, el: Element)`, `yinYangName(locale, yy: YinYang)`, `tenGodName(locale, g: TenGod)`, `tenGodGroupName(locale, g: TenGodGroup)`, `strengthName(locale, s: StrengthLevel)`, `tieName(locale, t: TieKind)`, `ageGapName(locale, a: AgeGap)`, `yongsinTag(locale, kind: "yongsin" | "huisin", el: Element): string`(“용신 · 목”), `elementProfileCopy(locale, verdict: ElementVerdict): ElementProfileCopy`(엔진 `element-profile.ts` 의 것과 같은 반환 타입; ko 값은 그 함수의 문장 그대로, 사전 값은 `(dominant, lacking) => string` 꼴 함수).
- `characters/index.ts`: `characterView(locale, c: Character): Character` — `family.name`·`family.label`·`scene.name`·`scene.principle`·`copy.hook/chips/desc/shadow`·`internal.basis` 만 바꾼 **새 객체**. `basis` 는 사전 함수 `basis: (p: { familyLabel: string; branch: string; group: string; principle: string }) => string`.
- `relations/index.ts`: `relationLabel(locale, type: RelationTypeId): string`, `roleLabels(locale, type): readonly [string, string] | null`(고정 역할만; `custom`·대칭은 null), `sectionCopy(locale, type, section: VariantSectionKey): { category: string; title: string }`, `fixedSectionCopy(locale, key: 고정 다섯 키): { category, title }`, `relationKindLabel(locale, k: RelationKind): RelationLabel`, `relationBadgeLabel(locale, b: RelationBadge): RelationLabel`.
- 사전 ko 의 모양: 위 함수가 읽는 중첩 객체(`stems: Record<Stem,string>`, `characters: Record<CharacterKey, {sceneName, hook, chips, desc, shadow}>`, `families: Record<Stem,{name,label}>`, `principles: Record<Branch,string>`, `types: Record<RelationTypeId,{label, roles: [string,string] | null}>`, `sections: Record<RelationTypeId, Record<VariantSectionKey,{category,title}>>`, `fixedSections`, `kinds`, `badges`). ko 값은 `characters-60.ts`·`relation-copy.ts`·`relation-types.ts`·`relationship.ts`·`to-section-headings.ts` 에서 **복사**한다(엔진 파일은 그대로 둔다).
- ja·en·zh: `export const ja: typeof ko = ko;` + 파일 머리 주석 `// D1 전까지 ko 폴백. 스펙 §4 "단계 사이의 스텁".`

- [ ] **Step 1: 테스트** — 각 네임스페이스에 `expectParity`; `saju.test.ts`: `stemName("ko","갑")==="갑"`, `stemName("ja","갑")==="갑"`(스텁), `elementProfileCopy("ko", v)` 가 엔진 `elementProfileCopy(v)` 와 `toEqual`; `characters.test.ts`: `characterView("ko", characterOf("갑","자"))` 가 원본과 `toEqual`, `characterView("ja", …)` 의 `keyTree` 가 원본과 같다(모양 보존, Review Focus 4), ko 사전의 60 키가 `CHARACTER_KEYS` 와 집합으로 같다; `relations.test.ts`: `sectionCopy("ko","lover","closeness")` 가 `RELATION_COPY.lover.closeness` 의 `{category,title}` 와 같다, `roleLabels("ko","parent")` 가 `["부모","자녀"]`.
- [ ] **Step 2: 실패 확인**
- [ ] **Step 3: 구현** — ko 값 복사는 손으로 옮기지 말고 일회성 스크립트(`scripts/` 가 아니라 스크래치)로 생성해 붙여넣어도 된다. 결과 파일은 사람이 읽는 모양(키별 줄바꿈).
- [ ] **Step 4: 통과 확인** — `npx vitest run src/i18n/messages`
- [ ] **Step 5: 커밋** — `feat(i18n): 엔진 표시명 어댑터 스텁 — saju·characters·relations (ko 값, 비-ko 는 폴백)`

---

### Task 5: 공용 컴포넌트 — 캐릭터 카드·로딩·피커·브랜드

**Files:**
- Create: `src/i18n/messages/{loading,picker}/…` + 테스트
- Modify: `src/components/character-card/CharacterCard.tsx`, `src/components/loading/{presets.ts,LoadingScreen.tsx}`, `src/components/CharacterLoading.tsx`(필요시), `src/components/PersonPicker.tsx`, `src/components/BrandLogo.tsx`, `src/components/wheel-picker/PickerSheet.tsx`
- Test: 각 컴포넌트 기존 테스트(있으면) + `loading.test.ts`·`picker.test.ts`

**Interfaces:**
- `loading` 사전: `presets: Record<LoadingPresetKey, { title, note?, steps: LoadingStep[] }>`, `firstTime`, `wrapUp`, `tips: readonly string[]`(4개 고정 튜플), `done`(“완료”), `didYouKnow`.
- `LOADING_PRESETS` 는 **상수에서 함수로**: `loadingPresets(locale): Record<LoadingPresetKey, LoadingPreset>`, `loadingTips(locale)`. 호출부(B 의 라우트들)는 이 함수를 쓰도록 **A 가 인자만 고친다**(Task 3 과 같은 이유).
- `CharacterCard` 는 `characterView(locale, character)` 를 **호출자가** 적용한 `Character` 를 받는다 — 카드는 locale 을 모른다. 카드 안의 `"양" ? "陽" : "陰"` 은 키 비교라 그대로. `scene.name.length <= 9` 분기는 `[...scene.name].length` 로 두고 임계값을 `characterCard` 사전이 아니라 카드 상수로 둔다(언어별 차이는 D1 이 번역 길이를 맞춘다 — 스펙 §7).
- `picker` 사전: `addProfile`(“새 프로필 추가”). `PersonPicker` 는 `useLocale()`.
- `BrandLogo` 의 “사주” 글자: `common.brandMark` 키 추가(ko “사주”, ja·zh·en “Saju”).
- `PickerSheet` “확인” → `common.confirm`.

- [ ] **Step 1: 테스트** — `loading.test.ts`: parity + `loadingPresets("ko").report.title === "리포트를 쓰고 있어요"`, `tips` 길이 4; `picker.test.ts`: parity. 기존 `LoadingScreen.test.tsx`/`PersonPicker.test.tsx` 가 있으면 `t("ko")` 참조로 고친다.
- [ ] **Step 2: 실패 확인**
- [ ] **Step 3: 구현** — `useLocale` 은 `"use client"` 파일에서만. 서버에서 렌더되는 컴포넌트는 `locale` prop 을 받는다.
- [ ] **Step 4: 통과 + typecheck**
- [ ] **Step 5: `ALLOWED` 에서 해당 파일 제거**
- [ ] **Step 6: 커밋** — `feat(i18n): 캐릭터 카드·로딩·피커·브랜드 문구를 사전으로`

---

### Task 6: 공용 컴포넌트 — 메뉴·국가 콤보박스·타임존

**Files:**
- Create: `src/i18n/messages/{menu,country}/…` + 테스트
- Modify: `src/components/AppMenu.tsx`, `src/components/CountryCombobox.tsx`, `src/components/TimeZoneSelect.tsx`, `src/lib/countries.ts`(`countryLabel` 만)

**Interfaces:**
- `menu` 사전: `support: { error, feedback, refund }`(`SUPPORT_ITEMS` 의 label — `kind` 는 그대로), `menuAria`, `accountAria`, `loginHint`, `login`, `logout`, `honorific: (name: string) => string`(“{name}님” / ja “{name}さん” / en “{name}” / zh “{name}”).
- `country` 사전: `countryAria`, `searchPlaceholder`, `searchAria`, `listAria`, `noResult`, `timeZoneAria`.
- `countryLabel(code, locale)` 시그니처는 그대로. ja·zh 가 영어명으로 떨어지는 건 D2 몫 — 이 Task 는 안 건드린다.

- [ ] **Step 1: 테스트** — parity 둘 + `AppMenu.test.tsx`(있으면) `t("ko")` 참조
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과**
- [ ] **Step 5: `ALLOWED` 제거** → **Step 6: 커밋** — `feat(i18n): 앱 메뉴·국가 콤보박스·타임존 문구를 사전으로`

---

### Task 7: 랜딩

**Files:**
- Create: `src/i18n/messages/landing/…` + `landing.test.ts`
- Modify: `src/app/[locale]/_components/{Hero,MenuSection,TrustSection,ReportPreview,CharacterSection,CharacterCardStack,FooterCta,LandingNav,UserMenu}.tsx`, `src/app/[locale]/_lib/catalog.ts`, `src/app/[locale]/page.tsx`
- Test: `_components/{Hero,MenuSection,FooterCta}.test.tsx`

**Interfaces:**
- `landing` 사전 최상위: `hero`, `menu`, `trust`(항목 3개 튜플), `preview`(샘플 리포트 — 이름 “지우”, 칩 3개, 본문은 **언어별로 자연스러운 샘플**이면 된다, 번역이 아니어도 됨), `character`, `cardStack: { oneOf: (n: number) => string }`, `footer`, `nav`, `user`.
- `catalog.ts`: `CATALOG` 상수 → `catalog(locale): CatalogItem[]`. `title`·`desc`·`price: "무료"` 는 사전(`landing.catalog` 가 아니라 **`common.catalog`** — `home/_components/ExploreGrid.tsx`·`report/RelatingSection.tsx` 도 쓴다). 원화 가격 문자열(`formatWon`)은 그대로.
- `UserMenu`·`AppMenu` 의 “{name}님” 은 `menu.honorific` 하나를 같이 쓴다.
- `FooterCta` 의 회사 정보 줄(`COMPANY.*` 라벨 “대표”·“사업자등록번호”·“통신판매업신고”·“전화”·“문의”)은 `landing.footer.company.*`. 법률 페이지 링크 텍스트(“이용약관”·“개인정보처리방침”)는 `common.legal.{terms,privacy}` — 로그인·결제 화면도 쓴다.

- [ ] **Step 1: 테스트** — `landing.test.ts` parity; `Hero.test.tsx` 를 `t("ko").hero.ctaNew` 등으로 바꾸되 "가격을 문자열로 박지 않는다" 케이스는 유지; `MenuSection.test.tsx` 의 `["성향 리포트","/report"]` 는 `catalog("ko")` 에서 읽는다; `Hero` 를 `"ja"` 로 렌더하면 `t("ja").hero.title` 이 들어 있다(사전이 실제로 갈리는지).
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과 + typecheck**
- [ ] **Step 5: `ALLOWED` 제거** → **Step 6: 커밋** — `feat(i18n): 랜딩 문구를 사전으로`

---

### Task 8: 문의 다이얼로그와 문의 옵션 와이어

**Files:**
- Create: `src/i18n/messages/support/…` + `support.test.ts`
- Modify: `src/components/support/SupportDialog.tsx`, `src/lib/support/types.ts`, `src/lib/support/store.ts`
- Test: `src/lib/support/store.test.ts`, `src/components/support/SupportDialog.test.tsx`(있으면)

**Interfaces:**
- `support` 사전: `kinds: Record<SupportKind, { title, desc, picker?, textLabel, placeholder, submit, sentTitle, sentDesc? }>`, `refundReasons: readonly [string, string, string, string]`(`REFUND_REASONS` 와 같은 순서 — 값은 한국어 정식, 표시는 이 배열), `fail`, `close`, `ok`, `pendingTitle`, `balance: (n) => string`, `loadFailed`, `retry`, `noRefundable`, `refundReason`, `sending`, `option: { report, match, consult, flow: (year: number | null) => string, deleted, untitledConsult, pair: (a, b) => string, refundSub: (remaining: number, won: string) => string }`.
- 와이어: `ServiceOption` 에서 `title`·`sub` 를 빼고 `detail` 추가 — `{ kind: "full_report", profileName: string | null } | { kind: "compatibility", subjectName: string | null, counterpartName: string | null } | { kind: "consultation", title: string | null, deleted: boolean } | { kind: "yearly_flow", year: number | null, profileName: string | null }`. `toServiceOption` 이 이것을 만들고 `SupportDialog` 가 사전으로 제목·부제를 조립한다. `refundAmount.toLocaleString("ko-KR")` → `formatWon`(P5 가 바꾼다, 지금은 원화 그대로).

- [ ] **Step 1: 테스트** — `store.test.ts` 의 `toServiceOption` 단정을 `detail` 모양으로; `support.test.ts` parity + `refundReasons` 길이가 `REFUND_REASONS.length`; 다이얼로그 테스트가 있으면 `t("ko")`.
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과 + typecheck**
- [ ] **Step 5: `ALLOWED` 제거(`SupportDialog.tsx`, `support/types.ts`, `support/store.ts`)** → **Step 6: 커밋** — `feat(i18n): 문의 다이얼로그 문구를 사전으로, 문의 옵션 와이어는 재료만 싣는다`

---

### Task 9: 퍼널과 리빌

**Files:**
- Create: `src/i18n/messages/{funnel,reveal}/…` + 테스트
- Modify: `src/app/[locale]/funnel/_components/**`(`steps/*`, `FunnelLayout`, `FunnelFooter`, `Stepper`, `LeaveConfirmDialog`, `CalculatingScreen`), `src/app/[locale]/funnel/_lib/date.ts`, `src/app/[locale]/reveal/_components/Reveal.tsx`
- Test: `funnel/_lib/date.test.ts`, 단계 컴포넌트 테스트(있으면)

**Interfaces:**
- `funnel` 사전 최상위: `layout`, `footer: { prev, next, start }`, `stepper: Record<StepKey, { label, sub }>`, `leave`, `calculating: { line: (name: string) => string }`(빈 이름이면 “당신의 사주를 세우고 있어요”), `name`, `gender: { title: (name: string) => string, … }`, `birth: { …, calendarLabel: (calendar, isLeapMonth, date: string | null) => string }`, `time`, `place`, `review: { keys: {…}, unknownPlace, … }`.
- `date.ts`: `formatDate`·`formatTime`·`formatCalendarLabel` **삭제**, `daysInMonth`·`clampDay` 만 남긴다. 단계 컴포넌트는 `formatDate(locale, …)`·`formatTime(locale, …)` (`src/i18n/format.ts`).
- 휠 피커의 `label: "년"`·`format: (v) => \`${v}년\`` 은 `funnel.birth.wheel.{year,month,day}` 와 `funnel.time.wheel.{hour,minute}` 의 함수 값.
- `reveal` 사전: `loading`, `title: (name: string) => string`, `start`.

- [ ] **Step 1: 테스트** — parity 둘; `date.test.ts` 에서 삭제한 함수 케이스 제거; `funnel.test.ts` 에 `calculating.line("")` 가 네 언어 모두 빈 이름 없이 자연스러운 문장(Review Focus 1: 결과에 `"님"`·`"さん"` 이 없다); `Stepper.test.tsx` 가 있으면 `t("ko").stepper`.
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과 + typecheck**
- [ ] **Step 5: `ALLOWED` 제거** → **Step 6: 커밋** — `feat(i18n): 퍼널·리빌 문구를 사전으로, 날짜는 format.ts 로`

---

### Task 10: 리포트

**Files:**
- Create: `src/i18n/messages/report/…` + `report.test.ts`
- Modify: `src/app/api/saju/_lib/sections/derive.ts`, `src/app/[locale]/report/_components/{SectionHeading,ReportBody,LockedSections,ReportError,ReportRateLimited,ReportShell,ChartEvidence,CompatibilitySection,EnvironmentSection,OuterInnerSection,RelatingSection}.tsx`, `src/app/[locale]/report/_lib/{evidence,to-meta,to-report-content}.ts`, `src/app/[locale]/report/_hooks/use-unlock.ts`, `src/app/[locale]/report/page.tsx`
- Test: `derive.test.ts`, `evidence.test.ts`, `to-meta.test.ts`, `to-report-content.test.ts`, `report.test.ts`

**Interfaces:**
- `report` 사전: `headings: Record<SectionKey, { category, title }>`(ko 는 레지스트리 `heading` 복사), `chart: { title, pillars: Record<PillarPosition, string>, elements, yinYang, strength, strengthEnds: [weak, strong], tags, daeun, disclaimer, dayMasterCell(“일간 · 我”), ageRange: (from, to) => string }`, `locked`, `error`, `rateLimited`, `shell: { share }`, `compat`, `env`, `outerInner`, `relating`, `meta: { birthLine: (p: { calendar, date, leap: boolean, time: string | null, dayPillar }) => string }`, `unlockFailed`.
- `derive.ts`: `sectionHeading(locale, key)`, `paidSectionHeadings(locale)` — `no` 는 지금처럼 선언 순서에서, 문구는 `report.headings`. 레지스트리의 `heading` 필드는 남긴다(ko 의 원본). `report.test.ts` 가 `t("ko").headings[k]` 와 `SECTIONS[k].heading` 이 전 키에서 같음을 단정한다(복사가 어긋나지 않게).
- `evidence.ts`: `toChartEvidence(locale, analysis, year)` — 태그·`dayMasterCell`·`ageRange` 는 사전, 십성·강약·용신 이름은 Task 4 의 `saju` 어댑터. `pillars[].ko` 필드는 `reading` 으로 이름을 바꾸고 `stemName(locale, …)` 의 값; `ChartEvidence.tsx` 는 `reading === char` 면 읽기 줄을 숨긴다.
- `to-meta.ts`: `toReportMeta(locale, profile, chart)` — 날짜는 `formatDate`, 시각은 `formatTime`, 조립은 `report.meta.birthLine`.
- `ChartEvidence.tsx` 의 `ELEMENT_STYLE.ko`·`han` 중 `ko` 는 `elementName(locale, …)` 로. `han` 은 유지.

- [ ] **Step 1: 테스트** — `report.test.ts`: parity, `headings` ↔ 레지스트리 일치, `paidSectionHeadings("ko").map(h => h.no)` 가 `PAID_SECTION_KEYS` 의 순서(Review Focus 5); `evidence.test.ts`·`to-meta.test.ts`·`to-report-content.test.ts` 는 `locale` 인자 추가와 `t("ko")` 참조; `derive.test.ts` 의 heading 케이스에 `locale`.
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과 + typecheck**
- [ ] **Step 5: `ALLOWED` 제거** → **Step 6: 커밋** — `feat(i18n): 리포트 문구·섹션 제목·원국 근거를 사전으로`

---

### Task 11: 전체 검증과 브라우저 확인

- [ ] **Step 1:** `npm run lint` · `npm run typecheck` · `npm test` · `npm run build` 전부 통과
- [ ] **Step 2:** `preview_start` `saju-dev`(3021) 로 `/ja`, `/en`, `/zh` 각각 랜딩 → `/funnel` 입력 → 리빌 → `/report` 까지 열어 스크린샷. 한국어가 보이면 그 파일을 고친다. 길이가 칸을 깨면 번역을 줄인다.
- [ ] **Step 3:** 잔존 검사 `ALLOWED` 가 영구 항목 + B·D 몫만 남았는지 확인하고, 남은 목록을 §5 의 세션 분할(B1 map / B2 match·consult / B3 home·flow·checkout·login / D1 / D2)에 맞춰 주석으로 묶는다.
- [ ] **Step 4:** 커밋 — `chore(i18n): A 단계 검증, 잔존 허용 목록을 세션별로 묶는다`

---

### Task 12: 병렬 세션 브리프

**Files:**
- Create: `docs/superpowers/plans/2026-10-21-ui-copy-i18n-briefs.md`

- [ ] **Step 1:** 다섯 브리프를 한 파일에 쓴다. 각 브리프는 스펙 경로·이 계획의 Task 1~4 가 만든 인터페이스(§Interfaces 를 그대로 복사)·맡는 파일 목록(`ALLOWED` 의 자기 묶음)·금지 목록(§5 공유 파일 규칙)·완료 기준(자기 `ALLOWED` 줄 제거, parity 테스트, lint·typecheck·test, 브라우저 확인 경로)·커밋 형식·환경 주의(Bash 샌드박스·PowerShell·`src/i18n/Link`)를 담는다. D1 은 `no-hangul.test.ts` 의 `it.todo` 세 개를 `it` 으로 바꾸는 것이 완료 기준. D2 는 `countries.ts` 에 `COUNTRY_JA`·`COUNTRY_ZH` 와 `regions.ts` 의 `label: Record<Locale, string>`, `countryLabel` 이 네 언어를 돌려주는 것.
- [ ] **Step 2:** 커밋 — `docs(i18n): B1·B2·B3·D1·D2 세션 브리프`
- [ ] **Step 3:** 이 커밋에서 다섯 세션을 시작한다 (`start_session`, fresh, 각자 워크트리, 브리프 본문은 그 파일의 해당 절).

---

## 자기 검토 메모

- 스펙 §4 의 "오류가 아닌 와이어 문구(문의 옵션)" 는 C 로 적혀 있지만 `SupportDialog` 가 A 라 Task 8 로 당겼다. `support/store.ts` 는 B 의 파일이 아니다. 스펙 §2 C 행의 괄호는 이 계획이 우선한다.
- 메타데이터: A 의 네 라우트(랜딩·퍼널·리빌·리포트)는 지금 자체 `metadata` 가 없고 레이아웃의 `siteTitle` 을 쓴다. 새로 붙이지 않는다(범위 밖). 제목 상수가 있는 라우트(홈·궁합·상담·지도)는 B 가 `generateMetadata` 로 바꾼다.
- `catalog.ts` 는 홈·리포트도 쓰므로 `common.catalog` 에 뒀다(§3 "둘 이상이 쓰면 common").
- `LOADING_PRESETS` 를 함수로 바꾸면서 B 의 호출부 인자를 A 가 고친다 — Task 3 의 `resolveDisplayName` 과 같은 "컴파일 유지" 이유. B 세션은 그 줄을 다시 만지지 않는다.
