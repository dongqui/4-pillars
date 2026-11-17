# Paddle 결제 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ja·en·zh 시장의 이용권 결제를 Paddle 로 받고, ko 의 포트원 흐름은 그대로 둔다.

**Architecture:** 언어가 통화를, 통화가 제공자를 정한다(`market.ts`). 주문·확정·환불의 뼈대는 지금 것 하나를 같이 쓰고, 제공자마다 다른 것은 "조회"와 "환불 호출" 두 군데뿐이다. 적립과 환불의 SQL 은 손대지 않는다.

**Tech Stack:** Next.js 16.2 (app/[locale]), Neon HTTP, zod 4, vitest 4, `@paddle/paddle-js`(브라우저), Paddle Billing REST(서버는 fetch + node:crypto).

**Spec:** `docs/superpowers/specs/2026-11-06-paddle-payments-design.md`

## Global Constraints

- 금액은 통화 최소 단위 정수. 가격표: t1 `KRW 1000 / JPY 150 / USD 100`, t5 `5000 / 700 / 450`, t10 `10000 / 1300 / 850`.
- 시장: `ko→KRW→portone`, `ja→JPY→paddle`, `en·zh→USD→paddle`.
- env 는 `src/lib/payments/config.ts`·`paddle-config.ts` 에서만 읽는다. `NEXT_PUBLIC_` 금지. 실제 값은 어떤 파일에도 적지 않는다.
- 돈이 움직이는 SQL(`confirmPurchaseAndCredit`·`executeRefund`)은 바꾸지 않는다. 새 SQL 도 한 문장.
- 마이그레이션은 파일당 한 문장, 추가형만, 0066 부터. **적용하지 않는다**(머지 직전에 한다).
- 주석·테스트명·커밋 메시지는 한국어. 커밋: `feat(scope): 한 줄` + `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- `next/link` 직접 import 금지(`@/i18n/Link`), 이동은 `localePath`.
- P4 산출물(`src/lib/llm/models.ts`, `src/i18n/length.ts`)은 건드리지 않는다.
- Next 관련 코드를 쓰기 전에 `node_modules/next/dist/docs/` 의 해당 문서를 본다(AGENTS.md).
- 각 Task 끝에서 `npm run typecheck` 와 해당 테스트가 통과해야 한다.

## Review Focus

1. 탭 두 개가 다른 언어일 때 — 화면이 보여 준 통화와 청구 통화가 같아야 한다 → Task 5 의 "요청의 currency 로 가격표를 읽는다" 테스트.
2. Paddle 거래가 `paid` 이지만 금액·통화가 주문 행과 다를 때 — 적립하지 않고 행을 내린다 → Task 4.
3. 웹훅이 같은 본문으로 두 번, 또는 완료 API 와 동시에 올 때 — 적립 한 번, 환불 거절 티켓 한 장 → Task 4·8.
4. Paddle 키가 일부만 설정됐을 때 — 결제창을 열지 않고 화면이 잠긴다 → Task 3·7.
5. 옛 `tosspayments` 행·모르는 통화 문자열 — 확정·환불에서 예외 없이 막다른 쪽으로 접힌다 → Task 4·8.

---

### Task 1: 통화와 시장

**Files:**
- Create: `src/lib/payments/currency.ts`, `src/lib/payments/currency.test.ts`
- Create: `src/lib/payments/market.ts`, `src/lib/payments/market.test.ts`

**Interfaces — Produces:**
```ts
// currency.ts
export const CURRENCIES = ["KRW", "JPY", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];
export function parseCurrency(v: unknown): Currency | null;
/** 1000,"KRW" → "1,000" · 150,"JPY" → "150" · 450,"USD" → "4.50" */
export function formatDigits(amount: number, currency: Currency): string;
/** "₩1,000" · "¥150" · "$4.50" */
export function formatMoney(amount: number, currency: Currency): string;
/** Paddle 등 API 용 최소 단위 문자열. 850 → "850" */
// market.ts
export const PROVIDERS = ["portone", "paddle"] as const;
export type Provider = (typeof PROVIDERS)[number];
export function parseProvider(v: unknown): Provider | null;
export function currencyFor(locale: Locale): Currency;
export function providerFor(currency: Currency): Provider;
```

- [ ] **Step 1: 실패하는 테스트** — `formatMoney(1234567,"KRW")==="₩1,234,567"`, `formatMoney(150,"JPY")==="¥150"`, `formatMoney(450,"USD")==="$4.50"`, `formatMoney(100000,"USD")==="$1,000.00"`, `formatMoney(5,"USD")==="$0.05"`, `parseCurrency("EUR")===null`, `parseCurrency(null)===null`; 시장 표 넷(`ko→KRW`, `ja→JPY`, `en→USD`, `zh→USD`), `providerFor("KRW")==="portone"`, `providerFor("JPY")==="paddle"`, `providerFor("USD")==="paddle"`, `parseProvider("tosspayments")===null`.
- [ ] **Step 2:** `npx vitest run src/lib/payments/currency.test.ts src/lib/payments/market.test.ts` → FAIL(모듈 없음).
- [ ] **Step 3: 구현** — 소수 자리는 `Record<Currency, 0 | 2>`, 시장은 `Record<Locale, Currency>`·`Record<Currency, Provider>`. `Intl`/`toLocaleString` 을 쓰지 않는다.
- [ ] **Step 4:** 같은 명령 → PASS.
- [ ] **Step 5: Commit** `feat(payments): 통화 표기와 시장 매핑`

### Task 2: 통화별 가격표와 가격 표기

**Files:**
- Modify: `src/lib/payments/pricing.ts`, `pricing.test.ts`
- Modify: `src/i18n/messages/common/{ko,ja,en,zh}.ts` (`price` 추가)
- Modify: `src/app/[locale]/_lib/catalog.ts`(+test), `_components/Hero.tsx`, `_components/MenuSection.tsx`, `home/_components/ExploreGrid.tsx`
- Modify: `src/app/[locale]/checkout/_lib/pricing.ts`(+test), `_components/{OrderSummary,PackagePicker,StickyPayBar}.tsx`, `page.tsx`
- Modify: `src/app/api/payments/orders/_lib/handler.ts`(상품명만), `src/lib/support/store.ts`(`packageTickets`)

**Interfaces:**
- Consumes: Task 1.
- Produces:
```ts
export interface TicketPackage { id: TicketPackageId; currency: Currency; amount: number; tickets: number; bonus: number }
export function getPackage(id: TicketPackageId, currency: Currency): TicketPackage;
export function listPackages(currency: Currency): TicketPackage[];
/** 통화와 무관한 적립 장수(보너스 포함). */
export function packageTickets(id: TicketPackageId): number;
/** 그 통화의 이용권 한 장 정가(t1). 환불의 쓴 장수 단가이기도 하다. */
export function unitPrice(currency: Currency): number;
// packageOrderName 삭제 — 상품명은 common(locale).tickets(n)
// common 사전: price: (amount: number, currency: Currency) => string
//   ko: KRW → "1,000원", 그 외 formatMoney · ja: JPY → "150円", 그 외 formatMoney · en·zh: formatMoney
// catalog.ts: ticketPriceLabel(locale): string, featurePriceLabel(locale, id): string (TICKET_PRICE_LABEL 삭제)
// checkout/_lib/pricing.ts: formatMoney 재수출, formatPerTicket(locale, pkg): string (formatKrw 삭제)
```

- [ ] **Step 1: 실패하는 테스트** — 가격표 9칸을 Global Constraints 값으로 단정, `unitPrice("JPY")===150`, `packageTickets("t10")===13`; `common("ko").price(1000,"KRW")==="1,000원"`, `common("ja").price(150,"JPY")==="150円"`, `common("en").price(450,"USD")==="$4.50"`, `common("ko").price(450,"USD")==="$4.50"`; `ticketPriceLabel("ko")==="1,000원"`, `ticketPriceLabel("ja")==="150円"`, `featurePriceLabel("en","full_report")` 는 `FEATURE_COST.full_report*100` 센트의 `$` 표기; `formatPerTicket("en", getPackage("t5","USD"))` 에 `"$0.75"` 포함.
- [ ] **Step 2:** `npx vitest run src/lib/payments/pricing.test.ts "src/app/[locale]"` → FAIL.
- [ ] **Step 3: 구현** — `PRICES: Record<TicketPackageId, Record<Currency, number>>` + 장수 표는 따로. 화면은 `currencyFor(locale)` 로 통화를 정해 내려보낸다. 주문 핸들러의 `orderName` 은 `common("ko").tickets(creditedTickets(pkg))`, 가격은 당장 `"KRW"` 고정(Task 5 가 연다). `won.ts` 는 Task 8 까지 남긴다.
- [ ] **Step 4:** `npm run typecheck && npx vitest run src/lib/payments "src/app/[locale]" src/i18n` → PASS.
- [ ] **Step 5: Commit** `feat(pricing): 통화별 가격표와 시장 통화 표기`

### Task 3: Paddle 설정과 API 클라이언트

**Files:**
- Create: `src/lib/payments/paddle-config.ts`(+test), `src/lib/payments/paddle.ts`(+test), `src/lib/payments/paddle-signature.ts`(+test)

**Interfaces — Produces:**
```ts
// paddle-config.ts — 전부 (env = process.env) 를 받고 부재는 null
export type PaddleEnvironment = "sandbox" | "production";
export function getPaddleEnvironment(env?): PaddleEnvironment | null;   // PADDLE_ENV, 그 외 값은 null
export function getPaddleApiKey(env?): string | null;                   // PADDLE_API_KEY
export function getPaddleClientToken(env?): string | null;              // PADDLE_CLIENT_TOKEN
export function getPaddleWebhookSecret(env?): string | null;            // PADDLE_WEBHOOK_SECRET
export function getPaddleProductId(env?): string | null;                // PADDLE_PRODUCT_ID
export function paddleReady(env?): boolean;                             // 다섯 다 있을 때만 true
// paddle.ts
export const PADDLE_API_BASE: Record<PaddleEnvironment, string>;        // sandbox-api.paddle.com / api.paddle.com
export class PaddleError extends Error { readonly type: string | undefined }  // type = error.code
export class PaddleNotConfiguredError extends Error {}
type Opts = { fetchImpl?: typeof fetch; env?: NodeJS.ProcessEnv };
export function createTransaction(a: { amount: number; currency: Currency; name: string; userId: string }, o?: Opts): Promise<{ id: string }>;
export function getTransaction(id: string, o?: Opts): Promise<PaddleTransaction>;   // zod: id, status(7), currency_code, details.totals.total(string), items[{id}]
export function lookupPaddle(id: string, o?: Opts): Promise<PaymentLookup>;          // Task 4 의 타입. total 은 Number(totals.total)
export function refundTransaction(id: string, a: { reason: string; amount?: number }, o?: Opts): Promise<void>;
// paddle-signature.ts
export function verifyPaddleSignature(a: { rawBody: string; header: string | null; secret: string; now: Date }): boolean;
```
`PaymentLookup` 은 이 Task 에서 `src/lib/payments/lookup.ts` 에 만든다: `{ state: "paid" | "dead" | "waiting"; currency: string; total: number; transactionId: string | null }`.

- [ ] **Step 1: 실패하는 테스트**
  - config: 다섯 중 하나씩 빼면 `paddleReady` false, `PADDLE_ENV=live` 는 null, 공백 값은 미설정.
  - `createTransaction`: 요청 URL 이 `PADDLE_ENV` 에 맞는 base + `/transactions`, 헤더 `Authorization: Bearer <key>`, 본문이 `{ items: [{ quantity: 1, price: { product_id, name, description: name, tax_mode: "internal", unit_price: { amount: "700", currency_code: "JPY" } } }], currency_code: "JPY", collection_mode: "automatic", custom_data: { userId } }` 와 같다. 응답 `{ data: { id: "txn_x" } }` → `{ id: "txn_x" }`. 4xx 는 `PaddleError`(type = `error.code`). 키 없으면 `PaddleNotConfiguredError`.
  - `lookupPaddle`: status 7개 → `paid`·`completed` = paid, `canceled` = dead, 나머지 = waiting. `details.totals.total: "450"` → `total: 450`. 모르는 status 는 zod 가 던진다.
  - `refundTransaction`: `amount` 없으면 `POST /adjustments` 본문 `{ action: "refund", transaction_id, reason, type: "full" }` 한 번. 있으면 먼저 `GET /transactions/{id}` 로 `items[0].id` 를 읽고 `{ …, type: "partial", items: [{ item_id, type: "partial", amount: "300" }] }`. 응답 status 가 무엇이든 2xx 면 성공. 타임아웃 15초(`AbortSignal.timeout`).
  - 서명: 고정 벡터(시크릿 `pdl_ntfset_test`, `ts=1700000000`, 본문 `{"a":1}`) 통과 · 본문 한 글자 변조 실패 · `now` 가 ts+301초면 실패 · `h1` 둘 중 하나만 맞아도 통과 · 헤더 null·형식 깨짐은 false(던지지 않는다).
- [ ] **Step 2:** `npx vitest run src/lib/payments/paddle` → FAIL.
- [ ] **Step 3: 구현** — `portone.ts` 의 모양(fetch 주입, 오류 본문 파싱 실패 삼킴)을 따른다. 상태 접기는 `switch + never`. 서명은 `createHmac("sha256", secret).update(`${ts}:${rawBody}`)` hex 를 `timingSafeEqual`(길이 다르면 false).
- [ ] **Step 4:** 같은 명령 + `npm run typecheck` → PASS.
- [ ] **Step 5: Commit** `feat(payments): Paddle 설정·API 클라이언트·서명 검증`

### Task 4: 제공자 중립 확정

**Files:**
- Modify: `src/lib/payments/store.ts`(+test), `confirm.ts`(+test), `portone.ts`(+test), `deps.ts`

**Interfaces:**
- Consumes: `PaymentLookup`, `lookupPaddle`, `Provider`, `Currency`.
- Produces:
```ts
// store.ts
export interface PendingOrder { paymentId: string; userId: string; amount: number; currency: Currency; provider: Provider; status: PurchaseStatus }
export function createPendingPurchase(i: { userId: string; paymentId: string; product: string; amount: number; tickets: number; currency: Currency; provider: Provider }, client?): Promise<void>;
// confirm.ts
export interface ConfirmDeps { findOrder(paymentId): Promise<PendingOrder | null>; lookupPayment(order: PendingOrder): Promise<PaymentLookup>; markPaid(...): Promise<boolean>; markFailed(paymentId): Promise<void> }
// portone.ts
export function lookupPortOne(paymentId: string, o?): Promise<PaymentLookup>;   // classify 가 여기로 이사
```

- [ ] **Step 1: 실패하는 테스트**
  - store: `toPendingOrder` 가 `currency`·`provider` 를 읽는다. `provider: "tosspayments"` 또는 `currency: "EUR"` 인 행은 `status: "failed"` 로 접힌다(값은 `portone`/`KRW` 로 채우지 않는다 — 테스트는 status 만 단정). `createPendingPurchase` 의 SQL 인자에 통화·제공자가 실린다.
  - confirm: (a) JPY 주문 + `{ state: "paid", currency: "JPY", total: 700 }` → confirmed, (b) 같은 주문 + `currency: "USD"` → `currency_mismatch` + markFailed, (c) `total: 699` → `amount_mismatch`, (d) `state: "waiting"` → `not_paid`, 행 그대로, (e) markPaid false → 다시 읽어 paid 면 `already`, (f) 이미 paid 면 lookup 을 부르지 않는다. 기존 KRW 케이스는 새 모양으로 유지.
  - portone: `lookupPortOne` 이 7개 상태를 접고 `amount.total`·`currency`·`transactionId` 를 옮긴다.
- [ ] **Step 2:** `npx vitest run src/lib/payments` → FAIL.
- [ ] **Step 3: 구현** — `deps.ts` 의 `lookupPayment` 는 `switch (order.provider)` + never 로 `lookupPortOne`/`lookupPaddle`. `findOrderByPaymentId` SELECT 에 `currency, provider` 추가. 완료 라우트의 `PortOneNotConfiguredError` 처리에 `PaddleNotConfiguredError` 를 더한다.
- [ ] **Step 4:** `npm run typecheck && npx vitest run src/lib/payments src/app/api/payments` → PASS.
- [ ] **Step 5: Commit** `refactor(payments): 확정을 제공자 중립 조회 결과로`

### Task 5: 주문 생성 — 두 제공자

**Files:**
- Modify: `src/lib/payments/order.ts`, `src/app/api/payments/orders/_lib/handler.ts`(+test), `orders/route.ts`

**Interfaces — Produces:**
```ts
// order.ts
export type PortOneOrder = { provider: "portone" } & OrderBase & PaymentRequestKind;
export interface PaddleOrder { provider: "paddle"; paymentId: string; clientToken: string; environment: PaddleEnvironment }
export type OrderResponse = PortOneOrder | PaddleOrder;
// handler: 요청 스키마 { packageId, currency: z.enum(CURRENCIES), method: z.enum(PAYMENT_METHOD_IDS).optional(), next? }
// CreateOrderDeps 추가: paddle: { clientToken: string; environment: PaddleEnvironment } | null;
//                      createPaddleTransaction(a: { amount; currency; name; userId }): Promise<{ id: string }>;
```

- [ ] **Step 1: 실패하는 테스트**
  - `currency: "JPY"`, t5 → `createPaddleTransaction` 이 `{ amount: 700, currency: "JPY", name: common(locale).tickets(6), userId }` 로 한 번, `createPending` 이 `{ paymentId: "txn_x", amount: 700, currency: "JPY", provider: "paddle", tickets: 6, product: "t5" }`, 응답 `{ provider: "paddle", paymentId: "txn_x", clientToken, environment }`.
  - locale 이 `ko` 여도 `currency: "USD"` 면 USD 가격(450)으로 Paddle 주문이 난다(요청의 통화를 따른다).
  - `paddle: null`(미설정) → 503 `paymentPreparing`, 거래도 행도 만들지 않는다.
  - `createPaddleTransaction` 이 던지면 행을 만들지 않고 예외가 올라간다. `createPending` 이 던지면 응답에 거래 ID 가 없다.
  - `currency: "KRW"` 인데 `method` 없음 → 400. KRW + method → 지금 응답 + `provider: "portone"`, `createPending` 에 `currency: "KRW"`, `provider: "portone"`.
  - `currency: "EUR"` → 400. 이메일 없는 구매자: 포트원은 409 그대로, Paddle 은 통과(결제창이 이메일을 받는다).
- [ ] **Step 2:** `npx vitest run src/app/api/payments/orders` → FAIL.
- [ ] **Step 3: 구현** — 라우트는 `paddleReady()` 일 때만 `paddle` 을 채우고 `PaddleNotConfiguredError` 를 503 으로 옮긴다.
- [ ] **Step 4:** `npm run typecheck && npx vitest run src/app/api/payments` → PASS.
- [ ] **Step 5: Commit** `feat(payments): 주문 생성이 통화로 제공자를 고른다`

### Task 6: Paddle 웹훅 — 결제 확정

**Files:**
- Create: `src/app/api/payments/paddle/webhook/route.ts`, `_lib/handler.ts`, `_lib/handler.test.ts`

**Interfaces — Produces:**
```ts
export interface PaddleWebhookDeps {
  verify(rawBody: string, signature: string | null): boolean;
  confirm(paymentId: string): Promise<ConfirmResult>;
  /** Task 8 이 채운다. 처리했으면 true. */
  refundRejected(transactionId: string, adjustmentId: string): Promise<boolean>;
}
export function handlePaddleWebhook(rawBody: string, signature: string | null, d: PaddleWebhookDeps): Promise<{ status: number; body: { ok: boolean; reason?: string } }>;
```

- [ ] **Step 1: 실패하는 테스트** — 서명 실패 400 `invalid_signature`(본문을 파싱하지 않는다) · JSON 아님 400 · `transaction.completed`·`transaction.paid` 는 `confirm(data.id)` 후 200 · confirm 이 `not_paid` 면 200 `{ ok: false, reason: "not_paid" }` · confirm 이 던지면 500 · `adjustment.updated` + `action: "refund"` + `status: "rejected"` 는 `refundRejected(data.transaction_id, data.id)` · `status: "approved"` 나 `action: "chargeback"` 은 아무것도 부르지 않고 200 · 모르는 `event_type` 200 · `refundRejected` 가 던지면 500.
- [ ] **Step 2:** `npx vitest run src/app/api/payments/paddle` → FAIL.
- [ ] **Step 3: 구현** — 라우트: 시크릿 없으면 503, `request.text()`, 헤더 `paddle-signature`. `refundRejected` 는 이 Task 에서 `async () => false`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Commit** `feat(payments): Paddle 웹훅으로 결제 확정`

### Task 7: 결제 화면

**Files:**
- Modify: `package.json`(`@paddle/paddle-js`), `src/i18n/messages/checkout/{ko,ja,en,zh}.ts`
- Modify: `src/app/[locale]/checkout/page.tsx`, `_components/CheckoutView.tsx`, `_components/OrderSummary.tsx`, `_hooks/use-payment.ts`
- Create: `src/app/[locale]/checkout/_components/PaddleNotice.tsx`, `_lib/paddle-locale.ts`(+test), `_lib/retry-confirm.ts`(+test)

**Interfaces — Produces:**
```ts
// checkout 사전 추가 키
//   paddle: { title, desc }                       — 결제수단 자리의 안내 한 칸
//   summary.securePaddle, summary.merchantOfRecord — "Paddle 이 판매자" 고지
//   pay.confirming                                — 캡처가 늦는 결제의 안내
//   methods.currency 는 (code: string) => string 으로 바꾼다 ("KRW 결제")
// paddle-locale.ts
export function paddleLocale(locale: Locale): string;   // ko→"ko", ja→"ja", en→"en", zh→"zh-Hans"
// retry-confirm.ts
/** not_paid(402) 면 간격을 두고 다시 묻는다. 그 밖의 실패는 바로 던진다. */
export function confirmWithRetry(post: () => Promise<{ ok: true } | { ok: false; kind: string }>, o: { tries: number; delayMs: number; sleep?: (ms: number) => Promise<void> }): Promise<"confirmed" | "pending">;
// CheckoutView props: { next, balance, packages, provider: Provider, currency: Currency, available: PaymentMethodId[], paddleReady: boolean }
// usePayment(next).pay(packageId, currency, method?)
```

- [ ] **Step 1: 실패하는 테스트** — `paddleLocale` 넷 · `confirmWithRetry`: 첫 응답 ok → confirmed(호출 1번) · not_paid 둘 뒤 ok → confirmed(3번) · 끝까지 not_paid → pending(tries 번) · `amount_mismatch` → 던진다(1번). 사전: 네 언어가 `typeof ko` 를 만족(typecheck) + `ja`·`en`·`zh` 의 `summary.merchantOfRecord` 에 `Paddle` 이 들어 있다.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: 구현**
  - `page.tsx`: `currency = currencyFor(locale)`, `provider = providerFor(currency)`, `listPackages(currency)`, `paddleReady()`.
  - `CheckoutView`: `ready = provider === "portone" ? methods.length > 0 : paddleReady`. Paddle 이면 `PaymentMethodList` 자리에 `PaddleNotice`.
  - `use-payment.ts`: 주문 응답의 `provider` 로 갈린다. Paddle 은 `initializePaddle({ environment, token, eventCallback })` 을 **동적 import** 로 올리고(ko 번들에 싣지 않는다) `Checkout.open({ transactionId, settings: { displayMode: "overlay", locale: paddleLocale(locale) } })`. `checkout.completed` → `Checkout.close()` → `confirmWithRetry({ tries: 5, delayMs: 2000 })` → confirmed 면 완료 화면, pending 이면 `pay.confirming` 문구와 idle. `checkout.closed` 는 완료 처리 중이 아닐 때만 idle.
  - `OrderSummary`: 금액은 `formatMoney(pkg.amount, pkg.currency)`, `secure` 문구와 MoR 고지는 provider 로.
- [ ] **Step 4:** `npm run typecheck && npm run lint && npx vitest run "src/app/[locale]/checkout" src/i18n` → PASS.
- [ ] **Step 5: Commit** `feat(checkout): Paddle 시장의 결제 화면과 오버레이 결제`

### Task 8: 환불 — 제공자 분기와 거절 웹훅

**Files:**
- Modify: `src/lib/payments/refund.ts`(+test), `refund-store.ts`(+test)
- Modify: `src/app/api/refunds/_lib/handler.ts`(+test), `refunds/route.ts`
- Modify: `src/lib/support/{store,types,label,mail}.ts`(+tests), `src/components/support/SupportDialog.tsx`, `src/i18n/messages/support/{ko,ja,en,zh}.ts`
- Create: `src/lib/payments/refund-rejected.ts`(+test); Modify: `src/app/api/payments/paddle/webhook/route.ts`
- Delete: `src/lib/payments/won.ts`

**Interfaces — Produces:**
```ts
// refund.ts
export interface RefundablePurchase { status: string; amount: number; currency: Currency | null; tickets: number | null; remaining: number | null; paidAt: Date | null }
export function refundAmount(p: { amount: number; currency: Currency | null; tickets: number | null; remaining: number | null }): number;  // currency null → 0
// refund-store.ts
export interface RefundCandidate extends RefundablePurchase { purchaseId: string; userId: string; paymentId: string; provider: Provider | null }
export function markRefundRejected(paymentId: string, client?): Promise<{ purchaseId: string; userId: string; amount: number; currency: Currency | null; tickets: number | null; refundAmount: number } | null>;
// refunds handler deps: configured(provider: Provider): boolean; cancel(provider: Provider, paymentId: string, o: { reason: string; amount?: number }): Promise<void>
// 응답: { amount: number; currency: Currency; pending: boolean }   — Paddle 은 성공해도 pending: true
// support/types.ts PurchaseOption 에 currency: Currency
// support/label.ts purchaseLabel(tickets, amount, currency)
// support/mail.ts SupportMailInput: refundAmountLabel?: string | null (refundAmount 대체), provider?: Provider
// support 사전: refund.policy 는 (unitPrice: string) => readonly [string, string]
// refund-rejected.ts
export function handleRefundRejected(transactionId: string, adjustmentId: string, d: { markRejected; getUser; insertTicket; mailer; now: Date }): Promise<boolean>;
```

- [ ] **Step 1: 실패하는 테스트**
  - 규칙: USD t10(850, 13장) 에서 3장 쓰면 `850 − 3×100 = 550`, 9장 쓰면 0 · JPY t5(700, 6장) 2장 쓰면 `400` · KRW 기존 케이스 유지 · `currency: null` 이면 0 이고 `isRefundable` false.
  - store: `toRefundCandidate` 가 통화·제공자를 파싱(모르는 값은 null) · `markRefundRejected` 의 SQL 이 `status = 'refunded' AND refund_failed_at IS NULL` 을 걸고 0행이면 null.
  - handler: `provider: "paddle"` 후보 → `configured("paddle")`, `cancel("paddle", paymentId, { reason, amount: 550 })`, 응답 `{ amount: 550, currency: "USD", pending: true }`, 티켓 `status: "resolved"` · 전액이면 `amount` 생략 · Paddle cancel 이 던지면 `markFailed` + 열린 티켓 + `pending: true` · `provider: null`(옛 행) → 409 `notRefundable`, execute 를 부르지 않는다 · `configured` 가 false 면 503 이고 execute 를 부르지 않는다 · 포트원 케이스는 `currency: "KRW"`, `pending: false` 로 유지.
  - 거절: `markRejected` 가 행을 주면 열린 티켓 한 장(`adminNote` 에 `adjustmentId`)과 메일 한 통, true · null 이면 아무것도 만들지 않고 false · `insertTicket` 이 던져도 메일은 간다.
  - label/mail: `purchaseLabel(6, 700, "JPY")` 에 `¥700`, `purchaseLabel(6, 5000, "KRW")` 는 지금 문자열 그대로(`이용권 6장 · 5,000원`).
- [ ] **Step 2:** `npx vitest run src/lib/payments src/lib/support src/app/api/refunds` → FAIL.
- [ ] **Step 3: 구현** — 라우트의 `cancel` 은 `switch (provider)` + never 로 `cancelPayment`/`refundTransaction`, `configured` 는 `getApiSecret()`/`paddleReady()`. SELECT 들에 `currency, provider` 추가. 다이얼로그는 금액을 `common(locale).price(amount, it.currency)` 로, 정책 줄은 `price(unitPrice(currencyFor(locale)), …)` 로. 웹훅 라우트가 `handleRefundRejected` 를 잇는다. `won.ts` 삭제.
- [ ] **Step 4:** `npm run typecheck && npx vitest run` → PASS.
- [ ] **Step 5: Commit** `feat(refund): 환불이 결제의 제공자·통화를 따른다`

### Task 9: 마이그레이션·설정 문서·한글 검사

**Files:**
- Create: `migrations/0066_purchases_currency_check.sql`, `0067_purchases_provider_check.sql`, `0068_purchases_provider_not_null.sql`; Modify: `migrations/README.md`
- Modify: `.env.example`, `docs/issues/payment.md`, `src/i18n/no-hangul-in-ui.test.ts`

- [ ] **Step 1:** `no-hangul-in-ui.test.ts` 에서 `// P5: 통화·상품명.` 과 `"src/lib/payments/",` 를 지우고 `npx vitest run src/i18n/no-hangul-in-ui.test.ts` → 남은 한글 줄을 본다.
- [ ] **Step 2:** 화면에 나갈 수 있는 문구는 사전으로, 서버 전용 개발자 오류만 남는 파일(`portone.ts`·`paddle.ts`)은 "서버 전용" 묶음에 파일 단위로 적는다 → PASS.
- [ ] **Step 3:** 마이그레이션 세 파일(스펙 §6 의 문장 그대로, 머리 주석에 "추가형 · 머지 직전 적용"). README 의 다음 번호를 0069 로, 세 파일의 적용 시점을 적는다. **실행하지 않는다.**
- [ ] **Step 4:** `.env.example` 에 `PADDLE_*` 다섯(이름·설명만), `docs/issues/payment.md` 에 스펙 §8 의 대시보드 절차와 운영 순서(마이그레이션 → 푸시).
- [ ] **Step 5: Commit** `chore(payments): Paddle env·마이그레이션(파일만)·한글 허용 목록 정리`

### Task 10: 전체 검증

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm run test && npm run build` → 전부 통과.
- [ ] **Step 2:** `saju-dev` 를 띄우고 curl 로 `/api/auth/review-login` 세션을 얻어 `/ko/checkout`·`/ja/checkout`·`/en/checkout`·`/zh/checkout` 서버 렌더 HTML 을 본다 — ko 는 `₩5,000`·결제수단 목록, ja 는 `¥700`, en·zh 는 `$4.50` 과 준비 중 잠금(키 없음).
- [ ] **Step 3:** 키가 있으면 샌드박스 결제·서명 웹훅 경합·환불(스펙 §9). 없으면 하지 못한 것으로 보고한다.
- [ ] **Step 4:** 공유 노트 폴더에 인계 노트(`p5-paddle-payments.md`).

---

## 실행 기록 (2026-11-17)

이 세션에서 직접(Native) Task 1~9 를 실행했다. Task 10 은 Step 1·2·4 까지 — Step 3(샌드박스 결제)은 키가 없어 하지 못했다.

계획과 달라진 것:

- `PendingOrder`·`RefundablePurchase` 의 `currency`·`provider` 는 `| null` 이다. 모르는 값을 status 로 접지 않고
  null 로 두고, 확정은 조회 없이 `not_paid` 로 물러난다(행은 그대로). `isRefundable` 이 `provider: null` 도 막는다.
- checkout 사전의 `methods.currency` 는 그대로 두고 `paddle.currency(code)` 를 새로 뒀다.
- 환불 거절 처리는 `src/app/api/payments/paddle/webhook/_lib/refund-rejected.ts` 에 있다.
- `toPurchaseOption` 은 통화를 모르는 행에 null 을 돌려준다.
- 한글 검사: `confirm.ts` 의 로그는 한 줄로 고쳐 허용 목록 없이 통과시켰다. 허용 목록에는 `portone.ts`·`paddle.ts`·
  `refund-rejected.ts` 를 파일 단위로 적었다.

독립 리뷰(브랜치 전체) 뒤에 고친 것:

- 부분 환불의 품목 ID 를 `details.line_items[0].id` 에서 읽는다(최상위 `items[]` 에는 없다 — 문서로 확인).
- 거래의 수량을 1 로 묶고, 결제창의 할인 코드·세금 번호 입력을 닫았다.
- 환불 거절 티켓에 사유(`기타`)를 채웠다 — 비우면 0050 의 CHECK 에 걸려 티켓이 생기지 않는다.
- 결제창 완료 뒤의 5xx·401·네트워크 오류를 실패가 아니라 "확인 중" 으로 본다.
- `Checkout.open` 의 동기 예외를 잡는다.
- 통화 없이 결제수단만 온 주문 요청(배포 전에 열어 둔 탭)을 원화로 받는다.
- 금액·통화 불일치 결제를 운영 메일로 알린다(`ConfirmDeps.reportMismatch`, `markFailed` 는 boolean).

남은 것은 스펙 §9 "샌드박스에서 꼭 확인할 것" 과 §10 에 있다.
