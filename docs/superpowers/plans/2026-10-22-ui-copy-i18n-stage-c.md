# P3 UI 카피 i18n — C 단계 구현 계획 (API 오류 키 · common 통합)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** API 가 돌려주는 사용자용 오류 문구를 핸들러의 **오류 키** + 라우트 층의 언어별 문구로 바꾸고, 병렬 세션이 "common 후보" 로 낸 중복 낱말을 common 으로 올린다.

**Architecture:** 핸들러(`src/app/api/**/_lib/handler.ts`)는 요청 객체를 모르므로 `{ status, body: { error: ApiErrorKey, params? } }` 를 돌려주고, `route.ts` 가 `localeFromHeaders(request.headers)` 로 언어를 알아 `respond.ts` 로 `{ code, error: 문구 }` 를 만든다. `api` 사전의 ko 키 집합이 `ApiErrorKey` 타입이라 사전에 없는 오류는 컴파일 에러다(스펙 §4). 클라이언트는 `error`(문구)를 그대로 보여주고, 기계 분기는 `code` 로 한다.

**Tech Stack:** Next.js 16 route handlers, vitest, 타입 사전(P1 패턴).

**Spec:** `docs/superpowers/specs/2026-10-20-ui-copy-i18n-design.md` §4 "API 오류 (C)", §3 사전 구조. A 계획 `2026-10-21-ui-copy-i18n-stage-a.md` 의 Global Constraints 가 그대로 적용된다.

## Global Constraints

- A 계획의 Global Constraints 전부(ko 값 불변, 문체, 용어표, Intl 금지, 템플릿 조립 금지, 커밋 형식, 환경 주의).
- 와이어 본문은 `{ error: string, code: ApiErrorKey, …나머지 }`. `error` 는 그 언어의 문구, `code` 는 키. 기존 기계 코드(`limit`·`unauthenticated`·`flow_v2_disabled`·`flow_v2_pending_busy`·`flow_v2_not_applicable`)는 **키 이름을 그대로** 둔다 — 클라이언트·테스트가 그 문자열을 안다.
- 핸들러는 문구를 모른다. 보간이 필요한 오류(인원·개수 상한)는 `params` 로 넘긴다.
- 핸들러 테스트는 `body.error` 를 키로 단정한다. 라우트 테스트가 ko·en 문구를 한 곳에서 본다.
- 라이브러리 오류 클래스(`MapPeopleLimitError`·`ProfileLimitError`·`CounterpartLimitError`·`ValidationError`·`GenerationError`)의 메시지는 그대로 두되 `e.message` 를 와이어에 싣지 않는다 — 핸들러가 키로 바꾼다.

## Review Focus

1. **핸들러가 키 대신 문구를 돌려주는 자리가 남음**: `body: { error: e.message }` 같은 패스스루. `respond.ts` 의 타입이 `ApiErrorKey` 만 받아 컴파일에서 걸려야 한다 (Task 1 테스트: 모르는 키는 타입 에러 — `// @ts-expect-error`).
2. **라우트의 JSON 파싱 실패·500 폴백**: 핸들러 밖에서 만드는 오류도 언어를 따라야 한다 (Task 3 라우트 테스트: `x-locale: en` 으로 잘못된 JSON 을 보내면 영어).
3. **보간 오류의 숫자**: `mapPeopleLimit` 의 `max` 가 사전 함수로 들어가 네 언어에서 숫자가 보인다 (Task 2 테스트).
4. **클라이언트의 기계 분기**: `body.error === "limit"` 이 문구로 바뀌면 깨진다 — `code` 로 바꾸고 테스트가 `code` 를 본다 (Task 4).
5. **common 통합 뒤 라우트 사전의 키 누락**: 라우트 사전에서 키를 지우고 common 을 읽게 바꿀 때 네 언어 parity 가 계속 통과해야 한다 (Task 5).

---

### Task 1: `api` 네임스페이스와 `respond.ts`

**Files:**
- Create: `src/i18n/messages/api/{ko,ja,en,zh,index}.ts`, `src/i18n/messages/api/api.test.ts`
- Create: `src/app/api/_lib/respond.ts`, `src/app/api/_lib/respond.test.ts`

**Interfaces:**
- `api` 사전 `ko.errors`: 아래 키 전부. 값은 문자열, 보간은 함수.
  - 공통: `serverError`(서버 오류가 발생했습니다) `invalidJson`(요청 본문이 유효한 JSON이 아닙니다) `unauthenticated`(로그인이 필요합니다 — 기존 기계 코드와 같은 키) `badRequest`(요청을 확인해 주세요) `invalidRequest`(잘못된 요청입니다) `invalidFormat`(요청 형식이 올바르지 않습니다) `checkInput`(입력을 확인해 주세요) `retryLater`(잠시 후 다시 시도해 주세요) `notFound`(항목을 찾을 수 없습니다) `targetNotFound`(대상을 찾을 수 없습니다)
  - 프로필: `profileNotFound` `limit`(프로필은 최대 n개 — `(max: number) => string`, 키 이름은 기존 기계 코드) `checkBirth`(생년월일시를 확인해 주세요) `checkNameBirth`(이름과 생년월일을 확인해 주세요) `invalidDate`(실제로 있는 날짜인지 확인해 주세요) `invalidYear`(선택할 수 없는 연도입니다) `alreadyDeleted`(이미 지워진 사람입니다) `pickAnother`(다른 사람을 선택해 주세요) `needSajuFirst`(먼저 사주 정보를 입력해 주세요)
  - 지도: `mapNotFound` `mapOwnerOnly`(지도 주인만 지울 수 있습니다) `mapPeopleLimit`: `(max: number) => string`(한 지도에는 최대 n명까지 추가할 수 있습니다)
  - 궁합: `counterpartLimit`: `(max: number) => string`(CounterpartLimitError 의 메시지 그대로 — 소스에서 확인)
  - 상담: `consultNotFound`(상담을 찾을 수 없어요) `questionLength`(질문을 1자 이상 1000자 이하로 입력해 주세요) `consultBirthInvalid`(이 생년월일로는 상담을 열 수 없어요) `consultContinueInvalid`(이 생년월일로는 상담을 이어갈 수 없어요) `consultClosed`(이 상담은 이미 마무리됐어요) `consultStartFailed`(상담을 시작하지 못했어요) `replyFailed`(답변을 받지 못했어요) `consultRaced`(다른 곳에서 대화가 먼저 진행됐어요. 새로고침하고 다시 시도해 주세요.)
  - 흐름: `flowNotFound` `flow_v2_disabled` `flow_v2_pending_busy` `flow_v2_not_applicable`(사용자 문구는 흐름 화면이 지금 보여주는 폴백과 같은 결로 짧게)
  - 이용권·결제·환불: `insufficientTickets`(이용권이 부족해요) `paymentPreparing`(결제를 준비 중입니다) `paymentNotConfirmed`(결제를 확인하지 못했습니다) `orderNotFound`(주문을 찾을 수 없습니다) `emailMissing`(이메일 정보가 없습니다. 다시 로그인해 주세요) `notRefundable`(환불할 수 없는 결제예요) `refundUnavailable`(지금은 환불을 처리할 수 없어요) `refundDuplicate`(이미 접수된 환불 요청이 있어요)
  - 사주 API: `sajuInvalid`(생년월일시를 확인해 주세요 와 같은 결 — ValidationError 의 개발자용 메시지를 대체) `generationFailed`(해석을 만들지 못했어요)
- `respond.ts`:
  - `type ApiErrorKey = keyof typeof ko.errors`
  - `type ApiErrorBody = { error: ApiErrorKey; params?: number }` — 함수 값 키만 `params` 를 받는다(타입으로 묶기 어려우면 `params?: number` 로 두고 테스트로 본다).
  - `apiError(locale, key, status, params?) => NextResponse` 와 `localizeBody(locale, body: ApiErrorBody | T) => { code, error } | T` (`"error" in body` 이면 변환). 두 함수 모두 `error` 에 문구, `code` 에 키.
  - `isApiErrorBody(body)` 타입 가드.

- [ ] **Step 1: 테스트** — `api.test.ts`: `expectParity`, `t("ko").errors.unauthenticated === "로그인이 필요합니다"`, `t("en").errors.mapPeopleLimit(15)` 에 `15` 가 들어 있다. `respond.test.ts`: `localizeBody("en", { error: "unauthenticated" })` → `{ code: "unauthenticated", error: t("en").errors.unauthenticated }`; `localizeBody("ko", { id: "1" })` 는 그대로; `apiError("ja", "invalidJson", 400)` 의 status 400·body 일본어; `// @ts-expect-error` 로 모르는 키가 타입 에러.
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과**
- [ ] **Step 5: 커밋** — `feat(i18n): api 오류 사전과 respond 헬퍼`

---

### Task 2: 핸들러가 오류 키를 돌려준다

**Files (Modify):** `src/app/api/{profiles,profiles/[id],profiles/[id]/primary,maps,matches,flows,flows/[id]/revisions,tickets/spend,payments/complete,payments/orders,refunds,support,saju}/_lib/handler.ts` 와 각 `handler.test.ts`

**Interfaces:**
- 각 `*Result.body` 의 `{ error: string }` 갈래를 `ApiErrorBody` 로 바꾼다.
- 라이브러리 오류 매핑: `MapPeopleLimitError` → `{ error: "mapPeopleLimit", params: MAX_MAP_PEOPLE }`, `ProfileLimitError` → `{ error: "limit", params: MAX_PROFILES }`, `CounterpartLimitError` → `{ error: "counterpartLimit", params: … }`, `ValidationError` → `sajuInvalid`, `GenerationError` → `generationFailed`.
- `payments/complete` 의 `{ error, kind? }` 는 `kind` 를 유지한다.

- [ ] **Step 1: 테스트** — 각 handler.test 의 한국어 오류 단정을 키로 바꾼다(`body.error` → `"unauthenticated"` 등). 상한 오류는 `params` 도 단정.
- [ ] **Step 2: 실패 확인** → **Step 3: 구현(핸들러 13개)** → **Step 4: 통과 + typecheck**
- [ ] **Step 5: 커밋** — `feat(i18n): 핸들러가 오류 키를 돌려준다`

---

### Task 3: 라우트가 문구로 바꾼다

**Files (Modify):** 위 핸들러의 `route.ts` 16개 + 핸들러 없는 `consultations/route.ts`·`consultations/[id]/messages/route.ts`·`maps/[share]/people/[id]/route.ts`·`flows/[id]/revisions/route.ts` 의 직접 JSON 오류. 각 `route.test.ts`(있으면).

**Interfaces:**
- `NextResponse.json(result.body, …)` → `NextResponse.json(localizeBody(locale, result.body), …)`. JSON 파싱 실패·500 폴백·401 은 `apiError(locale, "invalidJson" | "serverError" | "unauthenticated", status)`.
- `locale` 은 `localeFromHeaders(request.headers)`.

- [ ] **Step 1: 테스트** — 라우트 테스트 하나(`profiles/route.test.ts`)에 `x-locale: en` 으로 잘못된 JSON → `{ code: "invalidJson", error: t("en").errors.invalidJson }`, 헤더 없음 → ko. 상담 라우트 테스트가 있으면 같은 식.
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과 + typecheck**
- [ ] **Step 5: 커밋** — `feat(i18n): 라우트가 오류 키를 그 언어의 문구로 바꾼다`

---

### Task 4: 클라이언트의 기계 분기와 폴백

**Files (Modify):** `src/app/[locale]/{match/_components/MatchForm,consult/_components/{ChatRoom,ConsultBoard},map/_components/AddPersonModal,checkout/_hooks/use-payment}.tsx|ts`, `src/components/support/SupportDialog.tsx`, 흐름·궁합의 `access` 결과를 읽는 자리(`flow/_lib/to-start-outcome.ts` 등 — `reason` 은 와이어가 아니라 서버 내부라 그대로).

- [ ] **Step 1:** `body.error` 를 문구로 쓰는 자리는 그대로(이미 문구), `error === "<코드>"` 로 분기하는 자리는 `code` 로. (조사: 지금은 `home/page.tsx` 의 `?error=limit` 쿼리뿐이고 API 응답 분기는 없다 — 없으면 이 Task 는 확인만 하고 넘어간다.)
- [ ] **Step 2:** 해당 테스트 통과 → **커밋**(변경이 있을 때만) — `feat(i18n): 클라이언트가 오류 코드로 분기한다`

---

### Task 5: common 통합 (병렬 세션의 common 후보)

**Files:** `src/i18n/messages/common/*`, 해당 라우트 사전·컴포넌트(`support`·`consult`·`match`·`home`·`checkout`·`login`·`map`)

**Interfaces (common 에 추가):**
- `date: { today, yesterday, monthDay(m, d) }` — support·consult·match 의 같은 셋을 지우고 common 을 읽는다.
- `networkError`("연결이 끊겼어요. 다시 시도해 주세요") — match·consult 의 같은 문구.
- `backArrow`("← 돌아가기") — login·checkout.
- `tickets(n)` 은 이미 있다 — home·checkout 의 자체 `tickets` 키를 지우고 common 을 읽는다.
- 그 밖(년/월/일 단위·남성/여성·"지우기"·희신·신강 등)은 라우트 사전에 둔다 — 두 곳이 쓰지만 한쪽은 퍼널(A) 이라 옮기는 이득이 작다. 스펙 §3 의 "둘 이상" 규칙 예외로 ledger 에 적는다.

- [ ] **Step 1:** common 테스트에 새 키 단정 → RED → 구현 → 각 라우트 사전에서 중복 키 제거(parity 유지) → 전체 테스트 통과
- [ ] **Step 2: 커밋** — `refactor(i18n): 세션들이 낸 common 후보를 common 으로`

---

### Task 6: 잔존 검사를 `src/app/api` 까지

**Files:** `src/i18n/no-hangul-in-ui.test.ts`

- [ ] **Step 1:** `SCAN` 에 `app/api` 추가. 영구 허용에 프롬프트·섹션·생성기(`src/app/api/*/_lib/{prompt,sections,v2}/`, `*/_lib/{generator,gated-generator,produce,prompted,deepseek,pivots,score,month-scores}.ts`, `src/app/api/saju/_lib/input.ts`(ValidationError 개발자 메시지), `payments/webhook/`(운영 reason)) 을 넣고 실행해 남는 파일을 본다. 남는 것이 사용자용 문구면 Task 2·3 으로 되돌아가 고친다.
- [ ] **Step 2:** 통과 → **커밋** — `test(i18n): 잔존 검사가 API 라우트까지 본다`

---

### Task 7: 검증

- [ ] lint · typecheck · test · build.
- [ ] `preview_start saju-dev` 로 `/en/consult` 에서 로그인 없이 상담 시작(401 문구 영어), `/ja/funnel` 저장 흐름의 오류 폴백 확인 가능한 범위.
- [ ] 로드맵(`docs/superpowers/specs/2026-10-20-global-roadmap.md`) P3 행을 "완료(머지 대기)" 로, P4 항목에 "샘플 리포트 본문 언어별·축 라벨" 추가. 스펙 §1 en 용어표의 대소문자를 사전 값으로 갱신.
- [ ] 커밋 — `docs(roadmap): P3 완료 표시, P4 선행 항목 기록`
