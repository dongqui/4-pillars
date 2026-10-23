# LLM 파이프라인 언어별 (P4) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/ja` `/en` `/zh` 에서 리포트·궁합·흐름·상담의 LLM 본문이 그 언어로 생성되고, 언어마다 다른 캐시 행을 쓴다. ko 는 프롬프트도 캐시도 그대로다.

**Architecture:** 언어는 서버가 정해(`getLocale`/`localeFromHeaders`) 생성기까지 인자로 흐른다. 리포트 캐시는 PK 에 `locale` 이 들어가고 궁합·흐름·상담은 부모 행에 `locale` 을 고정한다. 프롬프트는 "한국어 지시문 공통 + 언어별 문체 블록 + 언어별 example" 이고, 스키마의 글자수 제약은 언어 배율을 곱하는 팩토리가 된다. [사실] 블록의 용어는 P3 사전 어댑터로 그 언어 표기가 된다.

**Tech Stack:** Next.js 16, TypeScript, Zod 4, Vitest, Neon(HTTP) Postgres, DeepSeek tool call.

**Spec:** `docs/superpowers/specs/2026-10-22-llm-locale-design.md`

## Global Constraints

- 주석·테스트명은 한국어. 커밋은 `feat(scope): 한국어 한 줄` + `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.
- 마이그레이션 파일 하나에 SQL 문장 하나. 다음 번호 `0061`. `CHECK (locale IN …)` 을 걸지 않는다.
- **ko 의 프롬프트·[사실] 블록·캐시 version 은 바뀌지 않는다.** 기존 ko 스냅샷 테스트는 수정 없이 통과해야 한다(수정이 필요해지면 설계 위반이다).
- `Record<Locale, …>` 로 네 언어를 강제한다. `Locale`·`LOCALES`·`isLocale` 은 `src/i18n/locales.ts`.
- 길이 배율: `LENGTH_SCALE = { ko: 1, ja: 1, zh: 0.7, en: 2.5 }`, `TITLE_SCALE = { ko: 1, ja: 1, zh: 0.7, en: 1.8 }`. 1 보다 큰 배율은 하한에 곱하지 않는다.
- `next/link` 직접 import 금지(`@/i18n/Link`), `redirect`·`router.push` 는 `localePath` 를 거친다.
- 실제 자격 증명 값을 문서·커밋·로그에 옮겨 적지 않는다. 평가 스크립트는 `--env-file=.env.local`.
- PowerShell 로 소스를 읽어 다시 쓰지 않는다(한글 깨짐). 치환은 Edit 도구나 Bash sed.
- 0062(PK 교체)는 **마지막 Task 에서만** 만든다. 그 전까지 `npm run db:migrate` 는 0061·0063~0065 만 적용한다.

## Review Focus

1. **같은 원국, 다른 언어** — ja 로 생성된 뒤 ko 로 열면 ko 캐시 미스가 나서 ko 로 새로 생성돼야 한다(ja 행을 보여 주면 안 된다). → Task 5 의 store 테스트.
2. **영어 출력이 길어서 섹션이 버려지는 것** — en `TraitNote.title` 30자, en v2 `headline` 80자가 통과해야 한다. zh v2 headline 11자가 통과해야 한다. → Task 2·4 의 팩토리 테스트.
3. **DB 에 모르는 locale 값** — `toMatchRow`·`toFlowRow`·`toConsultationRow` 가 `'xx'` 를 만나면 던지지 말고 `ko` 로 물러선다. → Task 6 테스트.
4. **example 이 지시문과 어긋나는 것** — ja·en·zh example 에 한글이 남거나, 숫자가 들어가거나, 그 언어 스키마를 못 넘는 example. → Task 9·10·11 의 레지스트리 테스트가 `LOCALES` 전부를 돈다.
5. **상담 이어가기의 언어** — 일본어로 연 상담을 `/en` 에서 이어 써도 답은 일본어여야 한다(행의 locale 이 이긴다). → Task 12 의 service 테스트.

---

### Task 1: 길이 배율 (`src/i18n/length.ts`)

**Files:**
- Create: `src/i18n/length.ts`, `src/i18n/length.test.ts`

**Interfaces:**
- Produces: `LENGTH_SCALE: Record<Locale, number>`, `TITLE_SCALE: Record<Locale, number>`, `scaleMax(locale: Locale, n: number): number`, `scaleMin(locale: Locale, n: number): number`, `scaleTitle(locale: Locale, n: number): number` (= TITLE_SCALE 로 상한만).

- [ ] **Step 1: 실패하는 테스트**

```ts
// src/i18n/length.test.ts
it("상한은 배율을 곱하고 1 아래로 안 내려간다", () => {
  expect(scaleMax("en", 20)).toBe(50);
  expect(scaleMax("zh", 1)).toBe(1);
});
it("하한은 1 보다 큰 배율을 무시하고 1 미만만 곱한다", () => {
  expect(scaleMin("en", 15)).toBe(15);
  expect(scaleMin("zh", 15)).toBe(11);
  expect(scaleMin("ko", 8)).toBe(8);
});
it("제목 배율은 따로다", () => {
  expect(scaleTitle("en", 20)).toBe(36);
  expect(scaleTitle("zh", 20)).toBe(14);
});
```

- [ ] **Step 2: 실행해 실패 확인** — `npx vitest run src/i18n/length.test.ts`
- [ ] **Step 3: 구현.** `Math.max(1, Math.round(n * f))`. 각 표에 "왜 이 값인가" 주석(스펙 §4 의 영어 2.5·제목 1.8·중국어 0.7 근거).
- [ ] **Step 4: 통과 확인**
- [ ] **Step 5: Commit** — `feat(i18n): 언어별 글자수 배율`

---

### Task 2: 리포트 스키마를 locale 팩토리로

**Files:**
- Modify: `src/app/api/saju/_lib/sections/primitives.ts`, `registry.ts`(13 섹션의 `schema`), `derive.ts`, `axes.ts`(axisSchema 는 그대로), `primitives.test.ts`, `registry.test.ts`, `derive.test.ts`
- Modify: 호출자 — `store.ts:decodeSections`(일단 `"ko"` 고정으로 컴파일만 맞추고 Task 5 에서 인자화), `produce.ts`(`parseSectionContent(key, raw, "ko")` 임시), `src/app/[locale]/report/_lib/report-content.ts` 가 `TitledText` 등 **타입**을 import 하면 `z.infer<ReturnType<typeof TitledText>>` 로.

**Interfaces:**
- Produces: `TitledText(locale)`, `ShortTitledText(locale)`, `TraitNote(locale)`, `LabeledText(locale)`, `KeyValue(locale)` — 전부 `(locale: Locale) => z.ZodObject<…>`(반환 타입 명시하지 말고 추론). 타입 별칭 `type TitledText = z.infer<ReturnType<typeof TitledText>>` 식으로 유지.
- `SectionSpec.schema: (locale: Locale) => z.ZodType`. `SectionContent<K> = z.infer<ReturnType<(typeof SECTIONS)[K]["schema"]>>`.
- `llmInputSchema(key, locale)`, `parseSectionContent(key, raw, locale)`.

- [ ] **Step 1: 실패하는 테스트** (`primitives.test.ts`·`registry.test.ts` 에 추가)

```ts
it("제목 상한은 언어 배율을 따른다 — en 36자 통과, ko 21자 거부", () => {
  const long = "a".repeat(36);
  expect(TraitNote("en").safeParse({ title: long, body: "b", basis: "c" }).success).toBe(true);
  expect(TraitNote("ko").safeParse({ title: "가".repeat(21), body: "b", basis: "c" }).success).toBe(false);
  expect(ShortTitledText("zh").safeParse({ title: "字".repeat(15), body: "b" }).success).toBe(false);
});
it("SectionContent 타입이 unknown 으로 넓어지지 않는다", () => {
  expectTypeOf<SectionContent<"overview">>().toHaveProperty("headline");
  expectTypeOf<SectionContent<"decisions">>().toHaveProperty("deciding");
});
```

기존 테스트의 `SECTIONS.x.schema.safeParse(...)` 는 전부 `.schema("ko").safeParse(...)` 로.

- [ ] **Step 2: 실패 확인** — `npx vitest run src/app/api/saju/_lib/sections`
- [ ] **Step 3: 구현.** `primitives.ts` 의 `.max(20)` → `.max(scaleTitle(locale, 20))`. registry 의 `schema: z.object(...)` → `schema: (locale) => z.object(...)`; 길이 제약 없는 섹션도 같은 모양. 팩토리 주석에 "언어 배율 때문에 팩토리" 한 줄. `axisSchema(axes)` 는 locale 을 받지 않는다(길이 없음) — 팩토리 안에서 그냥 부른다.
- [ ] **Step 4: 통과 + `npx tsc --noEmit`** (호출자 임시 `"ko"` 로 컴파일 통과)
- [ ] **Step 5: Commit** — `refactor(report): 섹션 스키마를 언어 배율 팩토리로`

---

### Task 3: 궁합·흐름 v1 스키마 팩토리

**Files:**
- Modify: `src/app/api/matches/_lib/sections/registry.ts`, `derive.ts`, `derive.test.ts`, `produce.ts`(임시 `"ko"`), `store.ts`(decode 가 parse 를 쓰면 임시 `"ko"`)
- Modify: `src/app/api/flows/_lib/sections/registry.ts`, `derive.ts`, `derive.test.ts`, `registry.test.ts`, `produce.ts`, `store.ts`(같은 처리)

**Interfaces:**
- `MatchSectionSpec.schema: (locale: Locale) => z.ZodType`, `matchLlmInputSchema(key, locale)`, `parseMatchSectionContent(key, raw, locale)`, `MatchSectionContent<K>` 는 `ReturnType` 경유.
- `FlowSectionSpec.schema: (locale: Locale) => z.ZodType`, `flowLlmInputSchema(key, locale)`, `parseFlowSectionContent(key, raw, locale)`(derive.ts 의 기존 파서 이름을 확인해 그 이름에 인자만 더한다).

- [ ] **Step 1: 테스트** — 궁합: `MATCH_SECTIONS.closeness.schema("en")` 이 36자 제목을 받고 `"ko"` 는 거부(TitledText 를 쓰는 섹션을 derive.test 에서 하나 골라). 흐름: 기존 derive.test 의 parse 호출에 `"ko"` 를 더해 그대로 통과(길이 제약이 없으므로 동작 변화 없음을 못 박는다).
- [ ] **Step 2: 실패 확인** — `npx vitest run src/app/api/matches/_lib/sections src/app/api/flows/_lib/sections`
- [ ] **Step 3: 구현.** 흐름 registry 의 "한때 팩토리였다 … 상수로" 주석을 "언어 배율 때문에 다시 팩토리" 로 고친다.
- [ ] **Step 4: 통과 + tsc**
- [ ] **Step 5: Commit** — `refactor(match,flow): 섹션 스키마를 언어 팩토리로`

---

### Task 4: 흐름 v2 스키마·지시문 숫자와 상담 스키마의 배율

**Files:**
- Modify: `src/app/api/flows/_lib/v2/schema.ts`, `schema.test.ts`, `prompts.ts`(`buildFlowReportUserV2`), `prompts.test.ts`, `generator.ts`(`generateFlowReportV2(input, transport, locale)` 와 `flowReportV2Schema(locale).safeParse`), `generator.test.ts`
- Modify: `src/lib/consultations/schema.ts`, `schema.test.ts`, `turn.ts`(`runTurn` 이 `input.locale` 을 넘긴다 — `RunTurnInput.locale: Locale` 추가), `turn.test.ts`

**Interfaces:**
- `flowReportV2Schema(locale: Locale)`, `flowReportToolSchema(locale: Locale)`, `type FlowReportV2 = z.infer<ReturnType<typeof flowReportV2Schema>>`.
- `v2/prompts.ts`: `export const V2_LENGTHS = { headline: [15, 55], monthHeadline: [8, 45], closingTitle: [6, 30] } as const` 와 `lengthRange(locale, key): string`(예 `"15~55자"` — `scaleMin`·`scaleMax`, closingTitle 은 `scaleTitle` 상한). `buildFlowReportUserV2(input: FlowGenerationInput, locale: Locale): string` 이 세 자리의 숫자를 이 함수로 찍는다. `schema.ts` 도 같은 상수를 import 한다(한 곳).
- 상담: `replyToolSchema(opts: ReplyOptions, locale: Locale)`, `parseReply(raw, opts, locale)`, `fallbackTitle(utterance, locale)`. 상수 `BUBBLE_MAX_CHARS`·`TITLE_MAX_CHARS`·`BASIS_CLAIM_MAX_CHARS` 는 ko 기준으로 그대로 export.

- [ ] **Step 1: 테스트**

```ts
// v2/schema.test.ts
it("zh 는 headline 11자를 받고 en 은 15자를 받는다 — 하한은 안 오른다", () => { /* overview.headline 만 바꾼 유효 리포트 픽스처로 */ });
it("en 은 headline 80자를 받는다", ...);
// v2/prompts.test.ts
it("지시문의 글자수 범위는 스키마와 같은 상수에서 나온다", () => {
  expect(buildFlowReportUserV2(input, "zh")).toContain("11~39자");
  expect(buildFlowReportUserV2(input, "en")).toContain("15~138자");
  expect(buildFlowReportUserV2(input, "ko")).toContain("15~55자");
});
// consultations/schema.test.ts
it("en 제목은 36자까지, 말풍선은 1500자까지", () => {
  expect(parseReply({ bubbles: ["x".repeat(1500)], title: "t".repeat(36), crisis: false }, { first: true, last: false }, "en").title).toHaveLength(36);
  expect(fallbackTitle("w".repeat(50), "en")).toHaveLength(36); // 35 + "…"
});
```

- [ ] **Step 2: 실패 확인**
- [ ] **Step 3: 구현.** `str(min, max)` → `str(locale, min, max)`. `generator.ts` 의 `flowReportToolSchema()`·`flowReportV2Schema.safeParse` 에 locale. `runTurn` 의 `replyToolSchema(opts)`·`parseReply(args, opts)`·`fallbackTitle` 에 `input.locale`. 기존 호출자(service.ts)는 임시로 `locale: "ko"` 를 넘겨 컴파일만 맞춘다(Task 12 가 바꾼다).
- [ ] **Step 4: 통과 + tsc**
- [ ] **Step 5: Commit** — `feat(flow,consult): 길이 제약에 언어 배율`

---

### Task 5: 리포트 캐시에 locale 축 + 마이그레이션 0061

**Files:**
- Create: `migrations/0061_saju_interpretation_sections_locale.sql`
- Modify: `migrations/README.md`(끝줄 "다음 번호는 0066 부터다" — 0062 는 예약, 이유 한 줄), `src/app/api/saju/_lib/store.ts`, `store.test.ts`, `produce.ts`, `produce.test.ts`, `types.ts`, `generate.ts`(Stub), `prompted.ts`, `prompted.test.ts`, `handler.ts`, `handler.test.ts`, `src/app/api/saju/route.ts`, `src/app/[locale]/report/page.tsx`

**Interfaces:**
- SQL: `ALTER TABLE saju_interpretation_sections ADD COLUMN locale text NOT NULL DEFAULT 'ko'`
- `getCached(chartKey: string, locale: Locale, keys: SectionKey[], client?)`, `decodeSections(rows, keys, locale)`, `putSections(chartKey, locale, sections, model, client?)`, `putSection(record: SectionRecord & { locale })`, `CacheRecord.locale: Locale`, `putCached(record)`.
- `ProduceDeps.getCached: (chartKey, locale, keys) => …`, `produceSections(analysis, deps, locale)`.
- `InterpretationGenerator.generateSections(analysis, keys, locale)`. `PromptedGenerator.generateSections` 가 `buildSectionRequest(analysis, key, locale)` 를 부른다(Task 9 가 시그니처를 만든다 — 이 Task 에서는 `buildSectionRequest(analysis, key, locale)` 의 세 번째 인자를 **받기만 하고 무시**하도록 `prompt/index.ts` 에 인자를 먼저 추가한다).
- `handleSaju(..., locale)` 또는 deps 에 `locale` — handler.ts 의 기존 시그니처에 맞춰 하나 고르고 route 가 `localeFromHeaders` 값을 넘긴다. page.tsx 의 `ProfileReport` 는 `getLocale()` 값을 `produceSections` 로.

- [ ] **Step 1: 테스트** (`store.test.ts`)

```ts
it("같은 원국이라도 locale 이 다르면 서로의 행을 못 본다", async () => {
  // fakeClient 가 values 를 기록한다. getCached("k", "ja", keys) 의 SQL 에 locale 파라미터가 실리고
  // 값 배열에 "ja" 가 있으며, putSections 의 INSERT 컬럼·ON CONFLICT 목록에 locale 이 있다.
  const { client, calls } = fakeClient([]);
  await getCached("k", "ja", keys, client);
  expect(calls[0].sql).toMatch(/locale = /);
  expect(calls[0].values).toContain("ja");
  await putSections("k", "ja", toSectionWrites({ outerVsInner }), "m", client);
  expect(calls[1].sql).toMatch(/ON CONFLICT \(chart_key, locale, section_key\)/);
  expect(calls[1].values).toContain("ja");
});
```

`produce.test.ts`: 가짜 deps 로 `produceSections(analysis, deps, "ja")` 가 `getCached` 에 `"ja"`, `generator.generateSections` 의 세 번째 인자에 `"ja"`, `putCached` 의 record.locale 에 `"ja"` 를 넘긴다.

- [ ] **Step 2: 실패 확인** — `npx vitest run src/app/api/saju`
- [ ] **Step 3: 구현.** SQL 세 곳(SELECT WHERE, INSERT 컬럼, ON CONFLICT). `decodeSections` 는 `parseSectionContent(key, row.content, locale)`. `StubGenerator` 는 인자만 받는다.
- [ ] **Step 4: 통과 + tsc + `npm run db:migrate`** (0061 만 적용됨을 출력으로 확인: `applying 0061_…`)
- [ ] **Step 5: Commit** — `feat(report): 해석 캐시에 locale 축`

---

### Task 6: 궁합·흐름·상담 행에 locale (0063~0065)

**Files:**
- Create: `migrations/0063_matches_locale.sql`, `0064_flows_locale.sql`, `0065_consultations_locale.sql` (각 `ALTER TABLE <t> ADD COLUMN locale text NOT NULL DEFAULT 'ko'`)
- Modify: `src/lib/matches/store.ts`(+test), `src/lib/flows/store.ts`(+test), `src/lib/consultations/store.ts`(+test), `src/app/api/matches/_lib/handler.ts`(+test), `src/app/api/matches/route.ts`, `src/app/api/flows/_lib/handler.ts`(+test), `src/app/api/flows/route.ts`

**Interfaces:**
- `MatchRow.locale: Locale`, `CreateMatchInput.locale: Locale`, `findOrCreateMatch` 의 INSERT 에 `locale`(ON CONFLICT 목록은 그대로 — 같은 쌍·관계는 첫 언어로 수렴).
- `FlowRow.locale: Locale`, `CreateFlowInput.locale: Locale`.
- `ConsultationRow.locale: Locale`, `CreateConsultationInput.locale: Locale`.
- 행 → 객체 변환: `const toLocale = (v: unknown): Locale => (isLocale(v) ? v : "ko")` 를 `src/i18n/locales.ts` 에 `localeOrDefault(v: unknown): Locale` 로 추가해 셋이 공유.
- 핸들러: `handleCreateMatch` 의 deps 또는 입력에 `locale: Locale` 이 들어가 `findOrCreate(userId, { …, locale })`. `handleCreateFlow` 도 같다. 두 route 는 이미 읽고 있는 `locale` 을 넘긴다.

- [ ] **Step 1: 테스트** — 각 store 테스트: INSERT 의 values 에 `"ja"` 가 있다; `toMatchRow({ …, locale: "xx" }).locale === "ko"`, `locale: "ja"` → `"ja"`. 핸들러 테스트: `findOrCreate` 가 받은 input 에 `locale: "ja"`.
- [ ] **Step 2: 실패 확인**
- [ ] **Step 3: 구현**
- [ ] **Step 4: 통과 + tsc + `npm run db:migrate`** (0063·0064·0065 적용 확인)
- [ ] **Step 5: Commit** — `feat(match,flow,consult): 행에 생성 언어 고정`

---

### Task 7: 모델 표

**Files:**
- Create: `src/lib/llm/models.ts`, `src/lib/llm/models.test.ts`
- Modify: `src/app/api/saju/_lib/generator.ts`(`MODEL` 삭제, `createGenerator(env, locale)`), `generator.test.ts`, `src/app/api/saju/route.ts`(캐시를 `Partial<Record<Locale, InterpretationGenerator>>` 로), `src/app/[locale]/report/page.tsx`(`sharedGenerator(locale)`), `src/app/api/matches/_lib/generator.ts`(`createMatchGenerator(locale)`), `src/app/api/flows/_lib/generator.ts`(흐름 v1 생성기 팩토리에 locale), `src/app/api/flows/_lib/v2/generator.ts`(`createFlowReportTransport(env, locale)`), `src/app/[locale]/flow/[id]/page.tsx`(`MODEL` import → `modelFor("flow", locale)`), `src/lib/consultations/model.ts`(삭제하고 `modelFor("consult", locale)`), `deps.ts`(`consultationDeps()` 의 `model` 은 Task 12 에서 턴 단위로 넘기므로 여기서는 `modelFor("consult", "ko")` 임시), `scripts/*.mts` 의 `CONSULT_MODEL` import

**Interfaces:**
- `export type Pipeline = "report" | "match" | "flow" | "consult"`, `export const MODELS: Record<Pipeline, Record<Locale, string>>`(전부 `"deepseek-v4-pro"`), `export const modelFor = (p: Pipeline, l: Locale): string`.
- `createGenerator(env = process.env, locale: Locale): InterpretationGenerator`.

- [ ] **Step 1: 테스트** — `modelFor("report", "ja") === "deepseek-v4-pro"`; `Object.keys(MODELS)` 가 네 파이프라인, 각각 `LOCALES` 전부를 갖는다(타입이 이미 강제하지만 런타임 값도 빈 문자열이 아니다). `createGenerator({ DEEP_SEEK_API_KEY: "k" }, "ja").model === modelFor("report", "ja")`.
- [ ] **Step 2–4: 실패 확인 → 구현 → 통과 + tsc**
- [ ] **Step 5: Commit** — `feat(llm): 파이프라인 × 언어 모델 표`

---

### Task 8: [사실] 블록 — 사전 어댑터로 그 언어 표기

**Files:**
- Modify: `src/i18n/messages/common/{ko,ja,en,zh}.ts`(terms 에 `huisin`, `wolun`, `branchAt: { year, month, day, hour }`(년지·월지·일지·시지) 추가), `src/i18n/messages/saju/index.ts`(주석 수정 + `pillarName(locale, p: { korean: string; hanja: string }): string` — ko 는 `korean`, 나머지는 `hanja`; en 은 `${hanja} (${pinyin})`. 한글 두 글자 문자열만 있는 호출자(`luckFacts` 의 `period.pillar`·`sewun.korean`, 흐름의 `sewunKorean`)를 위해 `pillarNameOf(locale, korean: string): string` 도 둔다 — `STEMS[s].hanja + BRANCHES[b].hanja` 로 조립. 핀인 표는 `src/i18n/messages/saju/pinyin.ts` 에 `STEM_PINYIN: Record<Stem, string>`·`BRANCH_PINYIN: Record<Branch, string>`, 표기는 `Jia-Zi` 처럼 하이픈 연결 첫 글자 대문자)
- Modify: `src/app/api/saju/_lib/prompt/facts.ts`(+test), `src/app/api/matches/_lib/prompt/facts.ts`(+test), `src/app/api/flows/_lib/prompt/facts.ts`(+test), `src/app/api/flows/_lib/v2/facts.ts`(+test), `src/lib/consultations/luck.ts`(+test), `src/lib/consultations/facts.ts`(+test)
- Modify: 호출자 컴파일 — `matches/_lib/prompt/index.ts`(ctx.locale), `flows/_lib/prompt/index.ts`, `flow/[id]/page.tsx` 의 `buildFlowContext(analysis, flow.flowYear, flow.months, flow.locale)`, `flows/_lib/handler.ts`·`v2` 호출부의 `buildFlowEvidence(…, locale)`, `consultations` 두 route 의 `factsForProfile(profile, new Date(), locale)`(messages route 는 **먼저 `getConsultation` 으로 행을 읽어 그 `locale` 을 쓴다** — 없으면 404)

**Interfaces:**
- `chartFacts(analysis: SajuAnalysis, opts: { label?: string; locale: Locale } = { locale: "ko" })` — 기존 2-인자 호출(`chartFacts(a)`, `chartFacts(a, "나")`)은 `label` 문자열도 받아 호환(`typeof opts === "string"`). 간지는 `pillarName`, 일간·오행·음양·십성·그룹·신강약은 어댑터, 용신·희신 값은 `elementName`.
- `MatchContext.locale: Locale`; `matchFacts(ctx)` 가 `ctx.locale` 로 `chartFacts` 와 `tieName`·`ageGapName`·`branchAt` 를 쓴다.
- `buildFlowContext(analysis, flowYear, months, locale)`; `YearFacts.sewun`·`daeun`(이름 변경, 값은 `pillarName`), `daeunSwitch.before/after` 도 같은 표기. `FlowContext.locale`.
- `buildFlowEvidence(analysis, flowYear, months, locale)`.
- `luckFacts(analysis, at, locale)`, `pillarTenGods(dayMaster, korean, locale)`, `factsForProfile(profile, at = new Date(), locale: Locale = "ko")`.

- [ ] **Step 1: 테스트**

```ts
// saju/_lib/prompt/facts.test.ts — 기존 ko 기대값은 한 글자도 안 바꾼다.
it("ja 는 간지와 용어가 사전 표기다", () => {
  const s = chartFacts(analysis, { locale: "ja" });
  expect(s).toContain("日干");            // common.ja.terms.dayMaster
  expect(s).toMatch(/[甲-癸][子-亥]/);     // 한자 간지
});
it("ja·zh·en 블록의 값 자리에는 한글이 없다 — 줄 머리 라벨은 예외", () => {
  for (const l of ["ja", "zh", "en"] as const) {
    const values = chartFacts(analysis, { locale: l }).split("\n").map((line) => line.split(":").slice(1).join(":"));
    expect(values.join("\n")).not.toMatch(/\p{Script=Hangul}/u);
  }
});
it("en 간지는 한자 + 핀인", () => { expect(chartFacts(analysis, { locale: "en" })).toMatch(/甲子 \(Jia-Zi\)|[甲-癸][子-亥] \([A-Z][a-z]+-[A-Z][a-z]+\)/); });
```

(두 번째 테스트에서 "값 자리" 는 콜론 뒤다. `일간(我)`·`성별: 남성`·`원국에 없는 십성` 처럼 한글 라벨이 콜론 **앞**에 있는 줄은 통과하고, `성별` 의 값 "남성"은 — `yinYangName` 처럼 어댑터가 없으므로 — `common.terms` 에 `gender: { male, female }` 이 있으면 그걸 쓰고 없으면 추가한다.) 궁합·흐름·v2·luck 도 같은 두 종류의 테스트(ko 불변, ja 값 자리 한글 없음).

- [ ] **Step 2: 실패 확인** — `npx vitest run src/app/api/saju/_lib/prompt src/app/api/matches/_lib/prompt src/app/api/flows/_lib src/lib/consultations`
- [ ] **Step 3: 구현.** 사전 네 파일에 키 추가(`typeof ko` 가 강제). facts 함수들은 한글 상수(`ELEMENT_ORDER`, `TEN_GOD_ORDER`, `POSITION_LABEL` 의 **라벨**은 그대로)에서 값을 꺼낼 때만 어댑터를 거친다.
- [ ] **Step 4: 통과 + tsc.** 특히 기존 ko 스냅샷 테스트가 **수정 없이** 통과하는지 `git diff --stat` 로 테스트 파일에 ko 기대값 변경이 없음을 확인.
- [ ] **Step 5: Commit** — `feat(prompt): [사실] 블록 용어를 그 언어 사전 표기로`

---

### Task 9: 문체 블록과 언어별 시스템 프롬프트

**Files:**
- Create: `src/app/api/saju/_lib/prompt/style/{ko,ja,en,zh}.ts`, `style/index.ts`, `style/style.test.ts`
- Modify: `src/app/api/saju/_lib/prompt/system.ts`(`SYSTEM_PROMPT` → `systemPrompt(locale)`), `system.test.ts`(있으면), `src/app/api/matches/_lib/prompt/system.ts`(`matchSystemPrompt(locale)`), `src/app/api/flows/_lib/prompt/system.ts`(`flowSystemPrompt(locale)`), `src/app/api/flows/_lib/v2/prompts.ts`(`flowReportSystemV2(locale)`), `src/lib/consultations/prompt.ts`(`counselorSystemPrompt(locale)`, `CRISIS_HOTLINE` → style 로), `src/lib/consultations/terms.ts`(`countTerms(locale, bubbles)`), 각 테스트
- Modify: 위 상수를 쓰던 호출자(`prompt/index.ts` 셋, `v2/generator.ts`, `consultations/prompt.ts:buildTurnMessages`, `service.ts` 의 `countTerms`) — 이 Task 에서는 `"ko"` 또는 이미 있는 locale 을 넘겨 컴파일만 맞춘다.

**Interfaces:**
- `style/ko.ts`: `export const ko = { language, register, address, hedging: string[], forbiddenEndings: string[], terms: string[], counselRegister, counselExamples: [string, string, string], counselLength: { newTopic: [number, number], followUp: [number, number], short: [number, number] } /* ko 글자수, 배율은 쓰는 쪽 */, flowRegister, crisis: { hotline: string | null; note: string } }`. 나머지 세 파일은 `typeof ko`. `terms` 는 **함수가 아니라 값**이되 `index.ts` 의 `termsOf(locale)` 가 `common.terms` 어댑터 값(일간·십성 10·그룹 5·오행 5·천간·지지·원국·대운·세운·용신·희신·신강·신약)과 `STYLE[locale].terms`(손으로 적은 추가분)를 합쳐 중복 제거해 돌려준다.
- `styleBlock(locale): string` — 시스템 프롬프트 "## 문체" 절 본문(지금 ko 문장을 ko 값으로 조립했을 때 **현재 SYSTEM_PROMPT 와 글자 단위로 같아야 한다**).
- `systemPrompt(locale): string`, `matchSystemPrompt(locale)`, `flowSystemPrompt(locale)`, `flowReportSystemV2(locale)`, `counselorSystemPrompt(locale)`.
- `countTerms(locale: Locale, bubbles: string[]): TermUsage`.
- ja·zh `crisis.hotline`: 빌더가 공식 사이트에서 확인한 번호만. en 은 `null`. 확인 못 하면 `null`.

- [ ] **Step 1: 테스트**

```ts
// style.test.ts
it("네 언어의 키가 같고 빈 값이 없다", () => expectParity(STYLE));
it("ja·en·zh 에 한글이 없다", () => { for (const l of ["ja","en","zh"] as const) expect(hangulLeaves(STYLE[l])).toEqual([]); });
it("금지 용어는 사전의 핵심 용어를 전부 품는다", () => {
  for (const l of LOCALES) {
    const c = common(l).terms;
    for (const t of [c.dayMaster, c.tenGods, c.fiveElements, c.chart, c.daeun, c.sewun, c.yongsin, ...Object.values(c.tenGod)]) expect(termsOf(l)).toContain(t);
  }
});
// system.test.ts
it("ko 시스템 프롬프트는 바뀌지 않았다", () => expect(systemPrompt("ko")).toBe(LEGACY_SYSTEM_PROMPT /* 기존 문자열을 테스트 파일에 고정 */));
it("ja 에는 ja 문체가 있고 ko 문체가 없다", () => {
  expect(systemPrompt("ja")).toContain(STYLE.ja.register);
  expect(systemPrompt("ja")).not.toContain("해요체");
  expect(systemPrompt("ja")).toContain("[사실]"); // 공통 규칙은 한국어 그대로
});
// consultations/prompt.test.ts
it("ko 상담 프롬프트는 바뀌지 않았다", ...);
it("en 상담 프롬프트는 분량을 배율로 찍고 번호 없이 안내한다", () => {
  const p = counselorSystemPrompt("en");
  expect(p).toContain(`${scaleMax("en", 650)}~${scaleMax("en", 1000)}`);
  expect(p).not.toContain("109");
});
// terms.test.ts
it("ja 답의 용어를 센다", () => expect(countTerms("ja", ["日干が強い"]).count).toBe(1));
```

- [ ] **Step 2: 실패 확인**
- [ ] **Step 3: 구현.** ko 값은 기존 문자열에서 **잘라 옮긴다**(재작성 금지 — 동일성 테스트가 지킨다). 궁합·흐름 덧붙임 절의 어미 예시는 `hedging`·`forbiddenEndings` 로. v2 "[문체] 1."·"7." 두 줄을 `flowRegister`·`termsOf` 로. 상담 프롬프트의 예시 세 문장을 `counselExamples` 로, "109" 와 "한국에서는 …" 문장을 `crisis` 로. `docs/prompts/2026-09-14-yearly-fortune-v2-prompts.md` 머리에 "문체 절과 예시는 코드(`style/`, `EXAMPLES`)가 소유한다(2026-10-24)" 한 줄.
- [ ] **Step 4: 통과 + tsc**
- [ ] **Step 5: Commit** — `feat(prompt): 언어별 문체 블록과 시스템 프롬프트`

---

### Task 10: 리포트 레지스트리 example 네 벌 + 요청 조립 + 축 라벨 사전화

**Files:**
- Modify: `src/app/api/saju/_lib/sections/registry.ts`(`example: Record<Locale, string>`, `heading` 은 그대로), `registry.test.ts`, `axes.ts`, `axes.test.ts`, `src/i18n/messages/report/{ko,ja,en,zh}.ts`(`axes`), `report.test.ts`, `src/app/api/saju/_lib/prompt/index.ts`(`buildSectionRequest(analysis, key, locale)` 본문), `index.test.ts`, `src/app/[locale]/report/_components/DecisionsSection.tsx`, `WorkStyleSection.tsx`

**Interfaces:**
- `SectionSpec.example: Record<Locale, string>`.
- `report` 사전 ko: `axes: { decisions: { deciding: "결정을 내릴 때", venturing: "새로운 일에 뛰어들 때", unsure: "확신이 없을 때", afterDeciding: "이미 결정한 뒤에는" }, workStyle: { starting: "일을 시작할 때", progressing: "일을 풀어가는 방식", collaborating: "함께 일할 때", troubled: "일이 꼬였을 때", performing: "성과를 낼 때" } }` — `as const` 없이 리터럴 객체(키가 타입이면 충분). ja/en/zh 는 `typeof ko` 가 강제.
- `axes.ts`: `export const DECISION_AXES = ko.axes.decisions; export const WORK_AXES = ko.axes.workStyle;`(import 는 `@/i18n/messages/report` 의 `messages.ko` 또는 `ko` 직접) — 주석 "라벨 문자열은 사전에만 있다".
- `buildSectionRequest(analysis, key, locale)`: `chartFacts(analysis, { locale })`, `systemPrompt(locale)`, `spec.example[locale]`, `llmInputSchema(key, locale)`.
- 화면: `axisRows(t(locale).axes.decisions, content)`.

- [ ] **Step 1: 테스트**

```ts
// registry.test.ts — 기존 example 테스트 셋을 LOCALES 로 확장
for (const l of LOCALES) {
  it(`${l} 톤 예시가 JSON 이고 숫자가 없고 그 언어 스키마를 통과한다`, () => {
    for (const [key, spec] of entries) {
      const parsed = JSON.parse(spec.example[l]);
      expect(spec.example[l], key).not.toMatch(/\d/);
      expect(spec.schema(l).safeParse(parsed).success, `${key}/${l}`).toBe(true);
    }
  });
}
it("ja·en·zh 예시에 한글이 없다", ...);
// prompt/index.test.ts
it("ja 요청은 ja 문체·ja 예시·ja 스키마를 싣는다", () => {
  const r = buildSectionRequest(analysis, "overview", "ja");
  expect(r.system).toBe(systemPrompt("ja"));
  expect(r.user).toContain(SECTIONS.overview.example.ja);
  expect(r.user).toContain("[요청 · overview]"); // 지시문은 한국어 공통
});
it("ko 요청은 바뀌지 않았다", () => expect(buildSectionRequest(analysis, "overview", "ko")).toEqual(LEGACY /* 테스트 파일에 고정한 기존 결과 */));
// report.test.ts
it("ko 축 라벨은 레지스트리의 DECISION_AXES·WORK_AXES 와 같은 객체다", () => { expect(t("ko").axes.decisions).toBe(DECISION_AXES); });
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/app/api/saju src/i18n/messages/report`
- [ ] **Step 3: 구현.** 39개 example 을 쓴다. 기준: 그 언어 독자의 생활 장면(한국 직장 비유 금지), 사주 용어 없음(`basis` 필드만 예외 — 거기엔 그 언어 사전 용어), 숫자 없음, 호칭 없음, 그 언어 스키마 통과(배열 섹션은 최소 개수를 채운다 — ko example 도 그래야 하므로 ko 의 `strengths`·`emotion`·`relating`·`love`·`playbook` example 을 **채운다**, 문장은 바꾸지 않고 항목만 더한다). 기존 ko example 테스트의 "숫자 없음" 은 그대로.
- [ ] **Step 4: 통과 + tsc**
- [ ] **Step 5: Commit** — `feat(report): 섹션 예시 네 언어·축 라벨 사전화`

---

### Task 11: 궁합·흐름 example 네 벌 + 요청 조립 + 페이지 배선

**Files:**
- Modify: `src/app/api/matches/_lib/sections/registry.ts`(`example: Record<Locale,string>`), `registry` 테스트(없으면 `registry.test.ts` 신설, Task 10 과 같은 세 검사), `src/app/api/matches/_lib/prompt/index.ts`(`buildMatchSectionRequest(ctx, key)` 가 `ctx.locale` 로 system·example·schema), `index.test.ts`, `src/app/api/matches/_lib/generator.ts`(`createMatchGenerator(locale)`), `produce.ts`(`parseMatchSectionContent(key, raw, ctx.locale)`), `src/app/[locale]/match/[id]/page.tsx`(ctx 에 `locale: match.locale`, `createMatchGenerator(match.locale)`)
- Modify: `src/app/api/flows/_lib/sections/registry.ts`(8 섹션 example 네 벌), `registry.test.ts`, `flows/_lib/prompt/index.ts`(`ctx.locale`), `index.test.ts`, `flows/_lib/generator.ts`, `produce.ts`(`ctx.locale`), `v2/prompts.ts`(`EXAMPLES: Record<Locale, string>`, `buildFlowReportUserV2` 가 `EXAMPLES[locale]`), `prompts.test.ts`, `v2/generator.ts`(`generateFlowReportV2(input, transport, locale)` — Task 4 에서 만든 시그니처에 system 도 locale), `src/app/[locale]/flow/[id]/page.tsx`(`buildFlowContext(…, flow.locale)`, v1 생성기·v2 transport·`generate: (i) => generateFlowReportV2(i, transport, flow.locale)`, `model: modelFor("flow", flow.locale)`), `v2/input.ts`(주석의 "프롬프트는 한국어(P4)" 는 그대로 맞다 — `careerTitle("ko", …)` 유지)

**Interfaces:**
- `MatchSectionSpec.example: Record<Locale, string>`, `FlowSectionSpec.example: Record<Locale, string>`, `EXAMPLES: Record<Locale, string>`.
- `createMatchGenerator(locale: Locale)`, 흐름 v1 생성기 팩토리도 `(locale)`.

- [ ] **Step 1: 테스트** — Task 10 과 같은 세 종류(JSON·숫자·한글·스키마 통과 × LOCALES; ko 요청 불변; ja 요청에 ja system·example). v2: `buildFlowReportUserV2(input, "ja")` 가 `EXAMPLES.ja` 를 품고 ko 는 기존과 같다.
- [ ] **Step 2: 실패 확인**
- [ ] **Step 3: 구현.** 궁합 7 × 3, 흐름 v1 8 × 3, v2 3사례 × 3 언어. v2 예시는 `합니다체` 대응(ja です・ます, en 평서, zh 书面).
- [ ] **Step 4: 통과 + tsc**
- [ ] **Step 5: Commit** — `feat(match,flow): 섹션 예시 네 언어와 생성 언어 배선`

---

### Task 12: 상담 배선

**Files:**
- Modify: `src/lib/consultations/service.ts`(`openConsultation(input + locale)`, `advanceConsultation` 은 `consultation.locale`), `service.test.ts`, `turn.ts`(`runTurn` 이 `buildTurnMessages({ …, locale })`, `model: modelFor("consult", locale)` — `TurnDeps.model` 을 지우고 `deps.modelFor?` 대신 **`ServiceDeps.model` 을 지우고 turn 이 표에서 읽는다**), `turn.test.ts`, `prompt.ts`(`BuildTurnInput.locale`, `buildTurnMessages` 가 `counselorSystemPrompt(input.locale)`), `prompt.test.ts`, `deps.ts`, `src/app/api/consultations/route.ts`(`openConsultation({ …, locale })`), `[id]/messages/route.ts`(Task 8 에서 이미 행을 먼저 읽는다), `service.ts` 의 `countTerms(consultation.locale, …)`

**Interfaces:**
- `openConsultation(input: { userId; profileId; facts; utterance; locale: Locale }, deps)`, `ServiceDeps` 에서 `model` 제거(`audit.ts` 는 자기 deps 를 따로 가지므로 건드리지 않는다).
- `RunTurnInput.locale: Locale`, `BuildTurnInput.locale: Locale`.

- [ ] **Step 1: 테스트**

```ts
// service.test.ts
it("연 언어가 ja 면 행에 ja 가 남고 첫 턴 시스템 프롬프트가 ja 다", async () => {
  // 가짜 store.createConsultation 이 받은 input.locale === "ja"; 가짜 transport 가 받은 messages[0].content === counselorSystemPrompt("ja")
});
it("이어가기는 요청 언어가 아니라 행의 언어를 쓴다", async () => {
  // getConsultation 이 locale: "ja" 행을 돌려주면 transport 의 system 이 ja — advance 입력에는 locale 이 없다
});
// prompt.test.ts
it("ko buildTurnMessages 는 바뀌지 않았다", ...);
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/lib/consultations src/app/api/consultations`
- [ ] **Step 3: 구현**
- [ ] **Step 4: 통과 + tsc**
- [ ] **Step 5: Commit** — `feat(consult): 상담 언어를 행에 고정하고 프롬프트에 반영`

---

### Task 13: `/report` 데모 삭제

**Files:**
- Modify: `src/app/[locale]/report/page.tsx`(absent & draft null → `redirect(localePath(locale, "/funnel"))` — `app/[locale]/funnel/page.tsx` 가 실제 입구인지 확인하고 그 경로), `src/app/[locale]/report/_lib/report-content.fixture.ts`(`sampleReportFor` 와 그 import 삭제, `sampleReport` 유지), `to-report-content.test.ts`(`sampleReportFor` describe 삭제), `ReportBody.test.tsx`(그대로)
- Modify: `docs/superpowers/specs/2026-10-20-global-roadmap.md` P4 행의 "`/report` 데모의 샘플 리포트 본문" 을 "데모 삭제로 해소(P4)" 로.

- [ ] **Step 1: 테스트** — page 단위 테스트가 없으므로 `no-bare-paths.test.ts` 가 새 redirect 를 통과하는지와 `npx vitest run src/app/[locale]/report` 로 충분. 데모 분기가 사라진 것은 `grep -n sampleReportFor src` 가 0 건.
- [ ] **Step 2–4: 구현 → 테스트·tsc·lint 통과**
- [ ] **Step 5: Commit** — `refactor(report): 픽스처 데모 분기 삭제, 퍼널로 보낸다`

---

### Task 14: 평가 스크립트와 샘플 기록

**Files:**
- Create: `scripts/locale-sample-eval.mts`, `docs/superpowers/outputs/2026-10-2x-llm-locale-samples.md`(실행 결과)

**Interfaces:**
- 실행: `npx tsx --env-file=.env.local scripts/locale-sample-eval.mts [ko|ja|en|zh ...]`. 인자 없으면 네 언어 전부. DB 에 쓰지 않는다(transport 만 만든다, store 를 부르지 않는다).
- 고정 사주: `consult-opening-eval.mts` 의 프로필(1993-04-17 14:30 여성 서울). 궁합 상대는 같은 파일 방식으로 두 번째 고정 사주(1990-10-25 남성 — `docs/superpowers/outputs/2026-07-30-*` 와 같은 사주) 를 만든다.
- 생성 항목(언어마다): 리포트 `overview`·`strengths`·`decisions`(`buildSectionRequest` + `createDeepSeekTransport`), 궁합 `verdict`, 흐름 v2 1건(`FLOW_REPORT_TIMEOUT_MS` 환경값 존중), 상담 첫 턴 1건(`runTurn`, 발화는 그 언어로 "사업을 시작해도 될까요" 의 번역을 스크립트 상수로).
- 기록 열: 스키마 통과, 글자 체계 검사(`ja`: 가나 있음·한글 없음 / `zh`: 한글·가나 없음·한자 있음 / `en`: CJK 없음 / `ko`: 한글 있음), 각 필드 글자수와 그 언어 상한 대비 비율, 가장 긴 제목(`title`·`headline`), 토큰·ms. 본문 전체를 마크다운으로 출력.

- [ ] **Step 1: 글자 체계 검사 함수 `scriptCheck(locale, text): { ok: boolean; reason?: string }` 를 `scripts/_lib/script-check.mts` 로 빼고 오프라인 테스트(`--self-test` 플래그, `consult-opening-eval.mts` 와 같은 방식)로 네 언어 샘플 문장을 검사.**
- [ ] **Step 2: 스크립트 작성, `--self-test` 통과.**
- [ ] **Step 3: 실행(백그라운드, 네 언어)** — 결과 파일을 outputs 에 저장. API 키·URL 을 출력에 남기지 않는다.
- [ ] **Step 4: 결과를 사용자에게 보여 주고 모델 표(`MODELS`)·`LENGTH_SCALE`·`TITLE_SCALE` 조정 여부를 묻는다.** 조정하면 Task 1·7 의 테스트 값도 함께.
- [ ] **Step 5: Commit** — `chore(scripts): 언어별 샘플 생성 평가`

---

### Task 15: PK 교체(0062)와 마무리

**Files:**
- Create: `migrations/0062_saju_interpretation_sections_pk_locale.sql` — `ALTER TABLE saju_interpretation_sections DROP CONSTRAINT saju_interpretation_sections_pkey, ADD PRIMARY KEY (chart_key, locale, section_key)`
- Modify: `migrations/README.md`(0062 가 늦게 들어온 이유 한 단락: 공유 개발 DB 에서 옛 코드를 깨뜨리는 문장이라 머지 직전에 적용), 로드맵 P4 행 상태

- [ ] **Step 1: 사용자에게 0062 적용 시점을 묻는다**(다른 워크트리 세션이 리포트 캐시를 쓰는 중이면 그 세션의 캐시 쓰기가 실패한다). 허락 뒤 `npm run db:migrate`.
- [ ] **Step 2: dev 서버(`saju-dev`, 3021)로 `/ja/report?profile=…` 를 review-login 세션 curl 로 열어 서버 렌더에 일본어 본문이 있는지 확인**(메모리 `verify-logged-in-pages-via-shell-login`). 같은 원국을 `/ko/report` 로 열어 한국어 캐시가 따로 쓰였는지 DB 에서 `SELECT locale, count(*) FROM saju_interpretation_sections WHERE chart_key = … GROUP BY 1`.
- [ ] **Step 3: `npm run lint && npm run typecheck && npm test && npm run build`** 전부 통과.
- [ ] **Step 4: Commit** — `feat(report): 해석 캐시 PK 에 locale`
- [ ] **Step 5: 머지 여부를 사용자에게 묻는다**(superpowers:finishing-a-development-branch).
