# LLM 파이프라인 언어별 (P4) 설계

날짜: 2026-10-22
상태: 설계 합의. 로드맵 `2026-10-20-global-roadmap.md` 의 P4. P1·P2·P3 가 main 에 있다(6771316).

## 목표

`/ja` `/en` `/zh` 에서 리포트(무료 섹션 포함)·궁합·흐름·상담의 **LLM 본문이 그 언어로 생성**되고,
한 언어로 만든 글이 다른 언어 사용자에게 재사용되지 않는다. 한국어 사용자가 보는 것은
지금과 같다 — 같은 지시문, 같은 캐시 행.

## 비목표

- 외부 i18n 라이브러리, 번역 API. 네 언어 자료는 전부 저장소의 타입 사전이다.
- 같은 궁합·흐름·상담을 두 언어로 보는 것. **시장마다 프로필이 따로 있다고 본다** — 한 사람이 언어를 바꿔 같은 결과물을 다시 여는 장면은 지원하지 않는다.
- 다른 LLM 공급자 추가. 이번에는 DeepSeek 안에서만 고르고, 평가에서 문제가 보이면 그때 결정한다.
- `/report` 데모(샘플 리포트)의 번역. 데모 자체를 없앤다(§7).
- 해석 기준(`criteria.ts`)·근거 검사기(`audit.ts`) 의 언어별화. 둘 다 실험 장치라 한국어로 둔다(§10 후속).

## 안티목표 (이러면 실패)

- 일본어 사용자가 한국어 캐시를 맞는다. (캐시 키에 언어가 없다)
- 영어 출력이 한국어 글자수에 맞춘 스키마 상한에 걸려 섹션이 통째로 버려진다.
- 한 언어의 example·문체 블록이 빠졌는데 컴파일과 테스트가 통과한다.
- 마이그레이션이 기존 ko 캐시를 지우거나 재생성을 일으킨다. (돈이 든다)
- 프롬프트에 "일본어로 써 달라"고 부탁만 하고, 언어가 틀린 출력을 걸러 낼 길이 없다 — 최소한 평가 스크립트가 글자 체계로 잡아야 한다(§9).

## 결정 사항 (대화에서 정한 것)

| 항목 | 결정 |
|---|---|
| 번역 방식 | **B**: 섹션 지시문·힌트는 한국어 공통(모델이 읽고 target 언어로 쓴다), **example 과 문체 블록은 네 언어 각각** 그 언어 독자에게 자연스러운 장면으로 새로 쓴다. 한국 글을 옮긴 느낌이 아니라 그 언어로 처음 쓴 글처럼 읽혀야 한다 |
| 저장 | 리포트 섹션은 PK 에 `locale`(원국 공유 캐시). 궁합·흐름·상담은 **부모 행에 `locale` 하나**, 만들 때의 요청 언어로 고정, 열 때는 그 값으로 생성·표시 |
| 모델 | 파이프라인 × 언어 → 모델 표를 두되 전부 `deepseek-v4-pro`. 평가 결과를 보고 바꾼다 |
| [사실] 블록 | 간지·명리 용어를 **그 언어의 용어표(P3 사전) 표기**로 낸다. ko 는 지금과 글자 하나 안 바뀐다. 로드맵의 "한자 통일" 은 이 결정으로 대체(2026-10-24, 리뷰에서 zh 간체·ja 通変星 과 번체 표가 어긋나는 것이 드러났다) |
| 축 라벨 | `report` 사전이 소유. 프롬프트는 ko 값을, 화면은 그 언어 값을 읽는다 |
| 데모 | `/report` 의 픽스처 데모 분기 삭제 → 퍼널 입구로 리디렉션 |

## 1. 언어가 들어오는 자리

생성 요청의 언어는 서버가 정한다 — proxy 가 심은 `x-locale` 을 `getLocale()`(RSC)·`localeFromHeaders(req.headers)`(API) 로 읽는다. 클라이언트가 보낸 값은 믿지 않는다(P1 결정 그대로).

| 파이프라인 | 언어의 출처 | 흘러가는 길 |
|---|---|---|
| 리포트 | 매 요청. `app/[locale]/report/page.tsx` 의 `getLocale()`, `api/saju/route.ts` 의 `localeFromHeaders` | `produceSections(analysis, deps, locale)` → `generator.generateSections(analysis, keys, locale)` → `buildSectionRequest(analysis, key, locale)`. 캐시 읽기·쓰기도 `locale` 을 받는다 |
| 궁합 | **행 생성 시** 한 번. `api/matches` POST 가 `localeFromHeaders` 로 읽어 `matches.locale` 에 적는다 | `match/[id]/page.tsx` 는 `match.locale` 을 `MatchContext.locale` 에 실어 `produceMatchSections` 로 넘긴다. 요청 헤더의 언어는 화면 문구에만 쓴다 |
| 흐름 | 행 생성 시. `api/flows` POST → `flows.locale` | v1: `FlowContext.locale`. v2: `generateFlowReportV2(input, transport, locale)` 와 `buildFlowReportUserV2(input, locale)`. `request_hash` 재료에 locale 을 넣지 않는다 — 한 flow 는 한 언어다 |
| 상담 | 행 생성 시. `api/consultations` POST(이미 `localeFromHeaders` 를 읽는다) → `consultations.locale` | `openConsultation(input + locale)`, `advanceConsultation` 은 행의 `locale` 을 읽어 `runTurn(input + locale)` → `buildTurnMessages(input + locale)` |

`InterpretationGenerator`·`MatchGenerator`·`FlowGenerator` 인터페이스와 `StubGenerator` 가 같이 바뀐다. 자리표시자 문구는 ko 그대로 둔다(한도 때문에 사용자에게 안 나간다).

## 2. 저장과 마이그레이션

다음 번호는 `0061` 부터다(`migrations/README.md` 끝줄을 갱신한다). 파일 하나에 문장 하나.

| 번호 | 문장 | 비고 |
|---|---|---|
| 0061 | `ALTER TABLE saju_interpretation_sections ADD COLUMN locale text NOT NULL DEFAULT 'ko'` | DEFAULT 가 기존 행을 ko 로 메운다 |
| 0062 | `ALTER TABLE saju_interpretation_sections DROP CONSTRAINT saju_interpretation_sections_pkey, ADD PRIMARY KEY (chart_key, locale, section_key)` | **ALTER 한 문장에 두 동작**. PK 교체는 이 한 파일이다 |
| 0063 | `ALTER TABLE matches ADD COLUMN locale text NOT NULL DEFAULT 'ko'` | |
| 0064 | `ALTER TABLE flows ADD COLUMN locale text NOT NULL DEFAULT 'ko'` | |
| 0065 | `ALTER TABLE consultations ADD COLUMN locale text NOT NULL DEFAULT 'ko'` | |

- `CHECK (locale IN (...))` 은 걸지 않는다. 언어 추가가 마이그레이션이 되면 안 된다(`relation_type` 과 같은 판단). 유효성은 `isLocale` 이 코드에서 본다.
- **0062 가 공유 개발 DB 를 깨는 순간이다.** PK 가 바뀐 뒤 옛 코드의 `ON CONFLICT (chart_key, section_key)` 는 "일치하는 유니크 제약이 없다" 로 실패해 다른 워크트리의 리포트 캐시 쓰기가 500 이 된다. 반대로 새 코드는 0062 전에 같은 이유로 실패한다. 그래서 **0061·0063~0065 는 바로 적용**하고(순수 추가형, 옛 코드에 무해), **0062 는 머지 직전에 적용**한다. 그 사이 새 코드로 개발 DB 를 치려면 이 브랜치 세션에서만 0062 를 적용한 뒤 머지까지 바로 간다 — 사용자에게 적용 시점을 묻는다(메모리 `shared-dev-db-across-worktrees`).
- 운영 DB 는 배포 전에 0061~0065 를 순서대로 적용한다. 0061 과 0062 사이에 옛 코드가 돌아도 읽기는 멀쩡하고 쓰기만 짧게 실패한다(캐시라 다음 열람에 회복).
- `saju_interpretations`(부모 행, `chart_key` PK) 는 그대로다. 언어와 무관한 원국 메타다.
- `match_sections`·`flow_sections`·`consultation_messages` 는 바뀌지 않는다. 부모 행이 언어를 안다.

### store.ts

- `getCached(chartKey, locale, keys)` / `putSections(chartKey, locale, ...)` / `putSection({ ..., locale })` / `CacheRecord.locale`. SQL 의 `WHERE` 와 `INSERT` 컬럼과 `ON CONFLICT (chart_key, locale, section_key)` 가 함께 바뀐다. `decodeSections` 는 그대로다(행이 어느 언어인지는 쿼리가 이미 걸렀다).
- 스토어 테스트: 같은 chart_key 로 ko·ja 를 각각 넣고 읽으면 서로 안 보인다(가짜 SQL 클라이언트가 (chart_key, locale, section_key) 로 행을 가른다). 이게 완료 기준의 "locale 별 격리" 다.
- `MatchRow.locale`·`FlowRow.locale`·`ConsultationRow.locale` 추가, `CreateMatchInput`·`CreateFlowInput`·`CreateConsultationInput` 에 `locale`. `toMatchRow` 등은 `isLocale` 로 좁히고 아니면 `ko` 로 물러선다(옛 행은 DEFAULT 로 이미 ko 다).

## 3. 프롬프트 구조

### 3.1 문체 블록 — 네 파이프라인이 공유

`src/app/api/saju/_lib/prompt/style/` 에 `ko.ts`·`ja.ts`·`en.ts`·`zh.ts`·`index.ts`. ko 가 기준 타입, 나머지는 `typeof ko`(P1 사전 방식). `index.ts` 가 `styleBlock(locale): string` 과 `STYLE: Record<Locale, StyleMessages>` 를 내보낸다.

한 언어의 블록이 담는 것:

| 필드 | 내용 | ko 값(지금 시스템 프롬프트에서 떼어 오는 것) |
|---|---|---|
| `language` | 출력 언어 선언 한 줄 | "한국어로 쓴다." |
| `register` | 말투 규칙 | 해요체("~예요", "~해요") |
| `address` | 호칭 금지의 그 언어 표현 | "당신", "고객님" 을 쓰지 않는다 |
| `hedging` | 단정 대신 경향으로 쓰는 어미 예 | "~한 편이에요", "~하기 쉬워요" |
| `forbiddenEndings` | 단정 어미 금지 예(궁합·흐름이 덧붙이는 것 포함) | "반드시 ~하게 됩니다" |
| `terms` | **금지 사주 용어 목록**, 그 언어 표기 | 일간·비견·…·대운·세운 |
| `counselRegister` | 상담용 말투 한 줄(합니다체가 아니라 해요체, 과장 금지) | 지금 "말투와 분량" 첫 문단 |
| `flowRegister` | 흐름 v2 용 말투 한 줄 | 합니다체 |

- ja: です・ます체, 「あなた」「お客様」 금지, 「〜しやすいです」「〜な傾向があります」. zh: 「您/你」 호칭 금지, 「比较容易…」「往往…」. en: 2인칭 호칭 없이 담담한 3인칭 없는 서술("Tends to…"), "you will definitely" 류 금지. 용어 목록(`terms`)은 **§5 의 용어 어댑터에서 런타임으로 뽑는다** — 사실 블록에 찍히는 글자, 금지 목록의 글자, 화면의 글자가 언어마다 같은 한 벌이어야 하고, 그 벌의 소유자는 사전이다. 어댑터가 주는 것(일간·십성 10·그룹 5·오행·천간·지지·원국·대운·세운·용신·희신·신강약)에 더해 언어마다 손으로 적는 것은 사전에 없는 일상형 금지어(ko "합충", ja 「相性の星」 류)뿐이고, 그 부분만 `typeof ko` 리터럴이다.
- `countTerms(text)`(`src/lib/consultations/terms.ts`) 는 `countTerms(locale, text)` 로 바뀌어 같은 `terms` 목록을 센다. 오행 한 글자 정규식은 ko 전용으로 남긴다.

### 3.2 시스템 프롬프트

- `SYSTEM_PROMPT` 상수 → `systemPrompt(locale): string`. 공통부(절대 규칙 1~6, 출력)는 한국어 그대로, "## 문체" 절만 `styleBlock(locale)` 로 바뀐다. "숫자를 쓰지 마라" 는 공통부다(언어 무관).
- `MATCH_SYSTEM_PROMPT` → `matchSystemPrompt(locale)`, `FLOW_SYSTEM_PROMPT` → `flowSystemPrompt(locale)`. 덧붙이는 규칙 문단은 한국어 그대로. 그 안의 어미 예시("~하기 쉬워요")는 `STYLE[locale].hedging` 에서 뽑는다.
- `FLOW_REPORT_SYSTEM_V2` → `flowReportSystemV2(locale)`. "[문체] 1. 합니다체로 쓴다" 가 `flowRegister` 로, 7번 용어 나열이 `terms` 로 바뀐다. 나머지 문장은 그대로다(docs/prompts 문서와의 대응은 §10).
- `COUNSELOR_SYSTEM_PROMPT` → `counselorSystemPrompt(locale)`. "## 말투와 분량" 의 말투 문단이 `counselRegister` 로, 분량(650~1,000자 등)은 §4 의 길이 배율을 곱한 수로 찍힌다. 본문 안의 예시 답변 세 문장("직접 방향을 정하고 운영하는 방식은 잘 맞아요…")은 `STYLE[locale].counselExamples: [string, string, string]` 로 빼서 그 언어로 둔다. 위기 안내 번호는 §5.

prefix 캐시: 한 상담·한 리포트 안에서 언어는 고정이라 시스템 프롬프트가 턴마다 같다. 캐시 경계 규칙(prompt.ts 머리 주석)은 그대로 성립한다.

### 3.3 섹션 레지스트리 — example 네 벌

`SectionSpec.example: Record<Locale, string>` (리포트 13, 궁합 7, 흐름 v1 8). `Record<Locale, …>` 이라 한 언어가 빠지면 컴파일 에러다. 흐름 v2 의 `EXAMPLES` 는 `Record<Locale, string>`(JSON 세 사례).

- 지시문(`prompt`)·축 힌트·관계 유형 관점(`relation-copy.ts` 의 `angles`·`caution`·`category`)·`[요청 · key]`·`[문체 예시]` 머리말은 한국어 공통이다. 모델은 한국어 지시를 읽고 문체 블록의 언어로 쓴다.
- example 은 번역이 아니라 **그 언어 독자의 생활 장면으로 새로 쓴 글**이다. 한국 직장 문화의 비유(회식·눈치)를 그대로 옮기지 않는다. 길이는 ko 와 비슷한 정보량, 글자수는 §4 배율 안.
- example 규칙은 언어마다 똑같이 걸린다: JSON 으로 파싱된다, 숫자가 없다(`/\d/`), **ja·en·zh 에 한글이 없다**(`parity.ts` 의 `HANGUL`), 그 언어의 스키마(§4, 그 locale 배율)를 **통과한다**. 마지막 항목은 지금 없던 검사다 — 배열 섹션의 example 이 최소 개수를 못 채우는 경우가 있으면 example 을 채워서 통과시킨다(example 은 모양의 본보기이기도 하다).
- 레지스트리 테스트는 `Object.entries(SECTIONS)` × `LOCALES` 로 돈다.

### 3.4 축 라벨

`report` 사전에 `axes: { decisions: { deciding, venturing, unsure, afterDeciding }, workStyle: { starting, progressing, collaborating, troubled, performing } }` 를 **const 리터럴 객체**로 둔다(`as Record<…>` 로 넓히지 않는다 — 키가 타입이어야 `axisSchema` 가 필드명을 살린다). `axes.ts` 의 `DECISION_AXES`·`WORK_AXES` 는 `messages.ko.axes.decisions` 등을 **재수출**한다 — 문자열의 소유자는 사전 하나다. 프롬프트(`axisPromptLines`)는 ko 라벨을 그대로 쓰고(지시문이 한국어니까), 화면(`DecisionsSection`·`WorkStyleSection`)은 `axisRows(t(locale).axes.decisions, content)` 로 그 언어 라벨을 읽는다. `axisCountWord` 는 한국어 지시문용이라 그대로다.

사전 import 방향: `api/saju/_lib/sections/axes.ts` → `@/i18n/messages/report` 는 `derive.ts` 가 이미 하는 방향이다.

## 4. 길이 상한 — 언어 배율

스키마의 글자수 상한·하한은 전부 한국어 기준으로 맞춰져 있다(제목 ≤20, v2 headline 15~55, closing title 6~30, 상담 title ≤20, 말풍선 ≤600, basis claim ≤120). 영어는 같은 내용이 글자수로 두 배 반이고 중국어는 세 글자 중 두 글자다. 그대로 두면 영어 섹션이 상한에, 중국어 v2 headline 이 하한에 걸려 **통째로 버려진다**(안티목표).

`src/i18n/length.ts` 에 `LENGTH_SCALE: Record<Locale, number> = { ko: 1, ja: 1, zh: 0.7, en: 2.5 }` 와 두 함수:

- `scaleMax(locale, n) = Math.max(1, Math.round(n * LENGTH_SCALE[locale]))` — 상한.
- `scaleMin(locale, n) = Math.max(1, Math.round(n * Math.min(1, LENGTH_SCALE[locale])))` — 하한. **1 보다 큰 배율은 하한에 곱하지 않는다.** en 하한을 2.5배로 올리면 v2 의 열두 달 제목 중 하나가 20자를 못 채워 이용권을 쓴 리포트 전체가 스키마에서 떨어진다(한 호출이 전체를 낸다). 하한은 "빈 값·한 단어" 를 막는 장치지 분량 유도가 아니다. zh 는 0.7 로 내린다(`str(15,55)` → `(11,39)`).
- 제목 전용 배율 `TITLE_SCALE = { ko: 1, ja: 1, zh: 0.7, en: 1.8 }`. `TraitNote.title`(히어로의 둥근 칩)·`ShortTitledText.title`(마지막 카드 넉 장)·`TitledText.title`·상담 `title`(목록 한 줄)처럼 **화면 폭이 상한을 정한 필드**에 쓴다. 영어 36자("Careful observer who acts late" 가 30자)면 칩에 들어간다는 추정이고, §9 평가가 각 언어의 가장 긴 제목을 따로 찍어 사람이 본다. 넘치면 화면을 손보는 것이 아니라 이 값을 내린다 — 화면 작업은 이 스펙 범위 밖이다.

적용 방식: 길이 제약이 있는 스키마는 **locale 을 받는 팩토리**가 된다.

- 리포트 `primitives.ts`: `TitledText(locale)`·`TraitNote(locale)`·`ShortTitledText(locale)` 는 `TITLE_SCALE`. 레지스트리의 `schema` 는 `(locale: Locale) => ZodType` 이고 `SectionContent<K> = z.infer<ReturnType<SECTIONS[K]["schema"]>>`. `llmInputSchema(key, locale)`·`parseSectionContent(key, raw, locale)`·`decodeSections(rows, keys, locale)`. 길이 제약이 없는 섹션도 팩토리 모양을 맞춘다 — 섹션마다 두 모양이면 호출부가 갈린다. (`axes.ts` 의 "반환 타입을 넓히지 마라" 경고는 그대로 유효하다 — 팩토리 반환 타입도 추론에 맡긴다.)
- 궁합 레지스트리: `primitives` 를 쓰므로 같은 모양.
- 흐름 v1 레지스트리: 길이 제약이 없다. 모양만 맞춘다(한때 팩토리였다가 상수가 됐다는 주석을 "언어 배율 때문에 다시 팩토리" 로 고친다).
- 흐름 v2 `schema.ts`: `flowReportV2Schema(locale)`·`flowReportToolSchema(locale)`. `str(min, max)` 가 `scaleMin`·`scaleMax` 를 쓴다(closing `title` 은 `TITLE_SCALE`). `buildFlowReportUserV2(input, locale)` 의 지시문 속 숫자("15~55자", "8~45자", "6~30자")는 **같은 함수로 계산한 값**을 찍는다 — 문서를 복사한 문자열이라 손으로 적혀 있는데, 스키마와 두 곳에서 어긋나면 모델이 지시대로 써도 스키마에 떨어진다. 영어는 "자" 대신 "characters" 로 단위를 바꿀 필요가 없다 — 지시문이 한국어고 글자수(JS length)가 기준이라고 명시한다.
- 상담 `schema.ts`: `BUBBLE_MAX_CHARS`·`TITLE_MAX_CHARS`·`BASIS_CLAIM_MAX_CHARS` 는 ko 기준 상수로 남기고 `replyToolSchema(opts, locale)`·`parseReply(raw, opts, locale)`·`fallbackTitle(utterance, locale)` 가 배율을 곱한다(title 은 `TITLE_SCALE`). `MAX_REPLY_TOKENS` 는 토큰이라 그대로다(영어는 글자당 토큰이 적어 상쇄된다).
- DeepSeek 가 tool 스키마의 상한을 안 지키는 것은 그대로다(메모리). 배율은 **파서가 그 언어의 정상 출력을 버리지 않게** 하는 장치고, 분량 유도는 여전히 프롬프트 몫이다.

## 5. [사실] 블록 — 언어별 용어표

사실 블록의 **간지와 명리 용어**는 그 언어의 UI 용어표가 쓰는 표기로 낸다. 소유자는 P3 사전(`common.terms`, `saju` 네임스페이스)이고, 읽는 길은 `src/i18n/messages/saju/index.ts` 의 어댑터(`stemName`·`branchName`·`elementName`·`yinYangName`·`tenGodName`·`tenGodGroupName`·`strengthName`·`tieName`·`ageGapName`)다. 어댑터 주석의 "프롬프트 쪽 호출자는 이 어댑터를 거치지 않는다 (P4)" 는 이 스펙으로 뒤집힌다 — 주석을 고친다.

| 언어 | 간지 | 용어 예 | 비고 |
|---|---|---|---|
| ko | 한글 `갑자`(지금 그대로) | 일간·비견·재성·신강·용신 | **글자 하나 안 바뀐다.** 기존 facts 스냅샷 테스트가 그대로 통과해야 한다 |
| ja | 한자 `甲子` | 日干・比肩・印綬・財星・身強・用神, 십성 총칭 通変星, 세운 年運 | 사전 값 그대로 |
| zh | 한자 `甲子` | 日主・比肩・财星・身强・用神(**간체**) | 사전 값 그대로 |
| en | 한자 + 영문 `甲子 (Jia-Zi)` | Day Master · Ten Gods · 사전의 en 십성·오행 이름 | 영문은 사전의 en 값. 한자 병기는 간지에만 — 용어는 영문 하나면 모델이 알아듣고, 괄호가 많아지면 줄이 안 읽힌다 |

규칙:

- **사전에 있는 용어만 바뀐다.** 줄 머리 라벨("오행 분포:", "성별:", "일간을 돕는 힘의 비율")과 범주값("받쳐줌·흔들림", "초반·중반·후반")은 한국어 그대로다 — 지시문이 한국어라 사실 블록의 한국어 설명도 같은 결에 있다. 나이차(또래·터울)는 `ageGapName` 이 있으니 바꾼다.
- 사전에 없는 것은 **사전에 키를 더한다**(P3 패턴): 희신(`huisin`), 월운(`wolun`), 자리 이름 년지·월지·일지·시지(궁합 tieLines), 그리고 `일간(我)` 의 `我` 는 네 언어 공통 한자라 그대로 둔다. `common.terms` 에 더하면 `typeof ko` 가 네 언어를 강제한다.
- 바꾸는 이유: 모델이 사실 블록에서 읽는 글자, 문체 블록의 금지 목록(§3.1 `terms`)에서 보는 글자, 화면이 보여 주는 글자가 **언어마다 정확히 같은 한 벌**이 된다. 금지 목록과 글자가 같아야 "이 말을 쓰지 마라" 가 대조 가능한 규칙이 된다.

호출 모양: `chartFacts(analysis, { label, locale })`(label 기본값 "원국"은 그대로 — 지시문 쪽 라벨), `matchFacts(ctx)`(ctx.locale), 흐름 v1 `buildFlowContext(…, locale)`·`flowFacts(ctx)`(`sewunKorean`·`daeunKorean` 필드는 이름을 `sewun`·`daeun` 으로 바꾸고 그 언어 표기를 담는다), 흐름 v2 `buildFlowEvidence(analysis, flowYear, months, locale)`(natal.dayMaster·annual.pillar·cycle.daeun·오행 키), 상담 `luckFacts(analysis, at, locale)`·`factsForProfile(profile, at, locale)`.

- `FLOW_CALC_VERSION`(v2 evidence 의 `request_hash` 재료)은 **올리지 않는다** — ko evidence 가 바이트 단위로 같다. `PROMPT_BUNDLE_VERSION` 도 **올리지 않는다**(구현 중 수정, 2026-10-24): ko v2 프롬프트가 픽스처로 바이트 동일하고 비한국어 행은 아직 없어, 올리면 ko pending revision 의 request_hash 만 흔들린다. 문체 절이 바뀐 것은 ja·en·zh 뿐이고 그 행은 이 버전에서 처음 생긴다.
- 캐시 `version`(리포트·궁합·흐름 v1 섹션)은 올리지 않는다. ko 프롬프트가 안 바뀌었다.
- `criteria.ts` 의 `basis` 문자열("비겁 세력 7.5(비견 2 · 겁재 2)")은 ko 사실 블록을 가리키는데 ko 가 안 바뀌므로 그대로 맞다.
- 궁합 `[관계]` 블록의 역할 이름: 고정 유형은 `relationLabel`(ko, 지시문 쪽)을 그대로 두고, custom 역할은 사용자가 그 언어로 쓴 것이 그대로 간다. P3 가 "P4 에서 다시 본다" 고 넘긴 "ja 사용자가 고른 親 이 DB 에 부모로 남는 문제" 는 **지시문이 ko 로 남는 이 설계에서는 그대로 맞다** — 변경 없음.
- 상담 위기 안내 번호(`CRISIS_HOTLINE`)는 `STYLE[locale].crisis: { hotline: string | null; note: string }` 로 간다. 지역은 ko→한국(109, 지금 값), ja→일본, zh→중국 본토(간체 사용자), en→**지역을 특정하지 않는다**(영어권은 한 나라가 아니다): en 은 `hotline: null` 이고 "거주 지역의 긴급 전화·자살 예방 상담 전화를 찾아 안내하되 번호를 지어내지 않는다" 는 문장만 둔다. ja·zh 값은 빌더가 **공식 사이트에서 확인한 번호만** 적고 커밋 메시지에 출처를 남긴다. 확인 못 하면 en 처럼 `null` — 지어낸 번호가 가장 나쁘다(지금 프롬프트의 "모르는 번호를 만들지 않는다" 와 같은 원칙).

## 6. 모델 선택 자리

`src/lib/llm/models.ts`:

```ts
export type Pipeline = "report" | "match" | "flow" | "consult";
export const MODELS: Record<Pipeline, Record<Locale, string>> = { /* 전부 "deepseek-v4-pro" */ };
export const modelFor = (pipeline: Pipeline, locale: Locale) => MODELS[pipeline][locale];
```

`generator.ts` 의 `MODEL`, 궁합·흐름 generator 의 `MODEL` import, `CONSULT_MODEL` 이 `modelFor` 로 바뀐다. `createGenerator(env, locale)` 처럼 생성기가 언어를 받아 transport 를 만든다 — route 의 모듈 레벨 캐시(`cached ??= createGenerator()`)는 `Record<Locale, …>` 로 바꾼다. DB `model` 컬럼에는 지금처럼 쓴 모델명이 들어간다. 표는 데이터라 바꾸는 데 코드 변경이 한 줄이다. 두 상수를 따로 둔 이유(리포트와 상담을 따로 내린다)는 표의 축으로 살아 있다.

## 7. 데모 삭제

`app/[locale]/report/page.tsx` 에서 `param.kind === "absent" && draft === null` 분기를 `redirect(localePath(locale, "/funnel"))` 로 바꾼다(퍼널 입구 경로는 `app/[locale]/funnel` — 빌더가 실제 첫 화면 경로를 확인). `sampleReportFor` 삭제, `sampleReport`(ko) 는 `ReportBody.test.tsx` 의 입력으로 남긴다. `to-report-content.test.ts` 의 `sampleReportFor` 테스트 삭제. 로드맵 P4 행의 "샘플 리포트 본문" 항목은 "데모 삭제로 해소" 로 적는다.

## 8. 화면 쪽 변경

- `DecisionsSection`·`WorkStyleSection`: 축 라벨을 사전에서(§3.4). 이것으로 `/en/report` 에 남아 있던 마지막 한국어가 사라진다 — `no-hangul-in-ui.test.ts` 의 허용 목록은 바뀌지 않는다(`axes.ts` 는 프롬프트 폴더라 이미 영구 허용).
- 궁합·흐름·상담 화면은 바뀌지 않는다. 저장된 본문이 그 행의 언어다.

## 9. 평가

`scripts/locale-sample-eval.mts` (새 파일). `--env-file=.env.local` 로 키를 읽고, DB 에 쓰지 않는다.

- 고정 테스트 사주(`consult-opening-eval.mts` 의 1993-04-17 여성)로 네 언어 × {리포트 `overview`·`strengths`·`decisions`, 궁합 `verdict`(테스트 사주 둘), 흐름 v2 전체 1건, 상담 첫 턴 1건} 을 생성한다.
- 기록: 스키마 통과 여부, **글자 체계 검사**(ja 출력에 가나가 있고 한글이 없다, zh 에 한글·가나가 없다, en 에 CJK 가 없다, ko 에 한글이 있다), 길이(글자수와 배율 대비 비율), 토큰·지연. 본문은 `docs/superpowers/outputs/2026-10-2x-llm-locale-samples.md` 에 그대로 적어 사용자가 읽는다 — 품질 판정은 사람이 한다.
- 이 결과를 보고 §6 의 표를 채운다. 바꾸지 않으면 표는 그대로 pro 다.

## 10. 테스트와 완료 기준

- 스토어: locale 격리(§2). 궁합·흐름·상담 store: 생성 시 locale 저장, 읽을 때 복원.
- 레지스트리(리포트·궁합·흐름 v1·v2 EXAMPLES): 네 언어 × {JSON, 숫자 없음, 한글 없음(ja·en·zh), 그 언어 스키마 통과}.
- 문체 블록: `typeof ko` 파리티(`expectParity`), `terms` ⊇ 핵심 용어, ja·en·zh 에 한글 없음.
- 시스템 프롬프트: 네 언어 각각 스냅샷 대신 **포함 검사** — 공통 규칙 문장이 있고, 그 언어의 `register` 가 있고, 다른 언어의 `register` 가 없다.
- 길이 배율: `scaleMin`·`scaleMax` 단위 테스트(en 하한이 안 오른다, zh 하한이 내린다), 영어 `TitledText` 가 36자 제목을 받고 ko 는 거부, zh v2 headline 이 11자를 받고 en v2 headline 이 15자를 받는다.
- 파이프라인 단위: `produceSections` 가 locale 을 generator 와 store 에 그대로 넘긴다(가짜 deps 로 인자 확인). 궁합·흐름·상담도 같은 모양.
- facts: **ko 블록은 기존 스냅샷·테스트가 글자 하나 안 바뀐 채 통과한다**(이게 B 의 핵심 검증이다). ja·zh·en 블록 테스트를 추가한다 — 간지가 한자, 용어가 그 언어 사전 값, en 에 한자 병기, 그리고 ja·zh·en 블록에 한글이 없다(줄 라벨은 예외 — §5).
- lint · typecheck · test · build 통과. 커밋은 워크트리 브랜치(`claude/llm-locale-525794`), 머지와 0062 적용 시점은 사용자에게 묻는다.

후속(이 스펙 밖): `audit.ts` 의 검사기 프롬프트와 `criteria.ts` 는 한국어 전용으로 남는다 — ja·en·zh 상담의 근거 검사는 되지 않는다. `docs/prompts/2026-09-14-yearly-fortune-v2-prompts.md` 는 v2 프롬프트의 원본 문서인데, 이 스펙 뒤로는 `prompts.ts` 가 문서를 "복사" 한 것이 아니게 된다 — 문서 머리에 "문체 절과 예시는 코드(`style/`, `EXAMPLES`)가 소유한다" 한 줄을 적는다.

## 11. 빌더에게 맡기는 것

- 네 언어 example·문체 블록·상담 예시 문장의 실제 문구. 기준: 그 언어로 처음 쓴 글처럼 읽히고, 사주 용어·숫자·호칭이 없고, 그 언어 스키마를 통과한다.
- 위기 안내 번호의 확인(§5). 확인 안 되면 번호 없이.
- `LENGTH_SCALE` 의 값은 출발점이다. 평가(§9)에서 길이 비율이 상한의 0.9 를 넘거나 하한에 걸리는 언어가 있으면 조정한다.
- 팩토리 전환 뒤 `SectionContent<K>` 가 `unknown` 으로 넓어지지 않는지 — `axes.ts` 경고 그대로, 타입 테스트 하나(`expectTypeOf`)로 못 박는다.
- 작업 순서. 추천: 스토어·마이그레이션(0061, 0063~0065 적용) → 길이 배율·팩토리 → 사전 키 추가·사실 블록 어댑터 → 문체 블록·시스템 프롬프트 → 레지스트리 example(언어별로 병렬 가능: 리포트 / 궁합 / 흐름 v1·v2 / 상담은 파일이 겹치지 않는다) → 축 라벨·데모 삭제 → 모델 표 → 평가 스크립트 실행 → 0062.

## 알려진 트레이드오프

- 지시문이 한국어라 ja·en·zh 출력의 품질은 모델이 한국어 지시를 얼마나 잘 읽느냐에 걸려 있다. DeepSeek 는 zh·en 이 강하고 ja 는 미지수다 — §9 가 재고, 안 되면 모델(또는 공급자)을 바꾼다. 지시문까지 네 언어로 두는 길은 비용 때문에 접었다.
- 궁합·흐름·상담의 언어를 행에 고정하므로, 언어를 바꿔 같은 결과물을 열면 옛 언어 글이 보인다. "시장마다 프로필이 따로" 라는 가정 위의 결정이다.
- 0062(PK 교체)가 공유 개발 DB 에서 다른 워크트리를 잠깐 깨뜨린다. 적용 시점을 머지 직전으로 몬다.
- en 의 길이 배율 2.5(제목 1.8)는 추정이다. 평가로 맞춘다.
- 흐름 v2 의 지연: ko 도 45초 예산 대비 75~98초 실측(`v2/generator.ts` 주석)이라, 글자수가 느는 en 은 페이지 `maxDuration 60` 안에 들어오기 더 어렵다. 이 스펙은 타임아웃·실행 경로를 건드리지 않는다 — §9 평가가 언어별 지연을 재서 기록하고, 넘치면 후속으로 올린다(ko 도 같은 문제를 안고 있어 P4 의 문제가 아니다).
