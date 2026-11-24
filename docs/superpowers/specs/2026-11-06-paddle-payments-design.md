# P5 — Paddle 결제 (해외 시장)

로드맵 `2026-10-20-global-roadmap.md` 의 P5. 한국은 포트원 V2 + NHN KCP 를 그대로 두고,
ja·en·zh 는 Paddle(Merchant of Record)로 받는다. 이 문서는 2026-11-06~17 브레인스토밍에서
사용자와 합의한 설계다.

## 1. 합의한 결정

| 물음 | 결정 | 이유 |
|---|---|---|
| 표시 가격과 청구 가격의 관계 | 서버가 통화를 못 박는다. 화면에 보인 통화·금액이 그대로 청구된다 | Paddle 은 기본적으로 구매자 국가로 통화를 고른다. 그대로 두면 `purchases.amount` 대조와 환불 계산이 통화를 넘나든다 |
| 가격표의 주인 | 코드(`pricing.ts`). Paddle 에는 상품 하나만 두고 금액은 거래마다 카탈로그 없는 가격으로 실어 보낸다 | 패키지 3 × 통화 3 의 Price ID 를 대시보드와 코드에 맞춰 두면 반드시 어긋난다. 표 한 장이 화면·청구·환불을 전부 먹인다 |
| 세금 | 세금 포함가(`tax_mode: internal`). 표시가 곧 청구액이다 | 일본 소비세·미국 판매세는 Paddle 이 그 안에서 뗀다 |
| zh 시장 | USD. 알리페이(CNY·승인 필요)는 하지 않는다 | 위챗페이는 USD 단건을 승인 없이 연다(대시보드 토글) |
| 환불 | 지금 흐름 그대로. Paddle 조정이 접수되면 사용자에게는 "접수" 로 끝. 거절 웹훅은 기존 실패 경로 | Paddle 환불은 비동기 승인이지만 거절은 드문 예외라 운영자가 본다. 상태를 늘리지 않는다 |
| 키 | 사용자가 발급해 `.env.local` 에 넣는다. 문서에는 이름만 | 키가 없어도 화면이 잠길 뿐 타입체크·테스트는 통과한다 |

### 가격표 (청구 금액, 통화 최소 단위)

| 패키지 | 장수(+보너스) | KRW | JPY | USD |
|---|---|---|---|---|
| t1 | 1 | 1,000 | 150 | 1.00 (100) |
| t5 | 5 (+1) | 5,000 | 700 | 4.50 (450) |
| t10 | 10 (+3) | 10,000 | 1,300 | 8.50 (850) |

환불의 "쓴 장수 단가" 는 그 통화의 t1 가격이다(KRW 1,000 · JPY 150 · USD 1.00).
Paddle 최소 결제액(USD 0.70 · JPY 100)을 전부 넘는다.

## 2. 시장: 언어 → 통화 → 제공자

```
locale ─ currencyFor ─▶ currency ─ providerFor ─▶ provider
ko                      KRW                        portone
ja                      JPY                        paddle
en, zh                  USD                        paddle
```

- `src/lib/payments/market.ts` 가 두 함수를 소유한다. 둘 다 `Record` 라 언어·통화를 추가하면 컴파일이 깨진다.
- **제공자는 통화의 함수다.** 주문 생성 요청은 화면이 보여 준 `currency` 를 싣고, 서버는 그 통화로 가격표를 읽고
  제공자를 고른다. 서버가 쿠키의 언어로 통화를 다시 고르지 않는 이유: 탭 두 개가 다른 언어면 쿠키와 화면이
  갈라져 "본 가격 ≠ 청구 가격" 이 된다. 금액은 여전히 서버 가격표에서만 온다 — 브라우저가 고르는 것은
  "어느 패키지를 어느 통화로" 뿐이고, 통화는 닫힌 집합이다.
- 금액은 어디서나 **통화 최소 단위의 정수**다. KRW·JPY 는 소수 자리가 없어 지금 값과 같고, USD 는 센트다.
  `purchases.amount`(int) 가 그대로 받는다.

## 3. 주문과 결제창

### 주문 생성 `POST /api/payments/orders`

요청: `{ packageId, currency, method?, next? }`. `method` 는 포트원일 때만 필요하다.
`currency` 가 빠지고 `method` 만 있으면 원화로 본다 — 배포 전에 열어 둔 탭은 통화를 보내지 않는데,
그 화면은 어느 언어든 원화와 결제수단 목록을 보여 주고 있었다. 둘 다 없으면 400.

- **KRW(포트원)**: 지금과 같다. 응답에 `provider: "portone"` 판별자만 더한다.
- **JPY·USD(Paddle)**:
  1. Paddle `POST /transactions` 로 거래를 만든다 — `currency_code` 고정, 품목 하나(수량 1),
     카탈로그 없는 가격(`product_id` = env 의 상품, `unit_price`, `tax_mode: "internal"`,
     `quantity: { minimum: 1, maximum: 1 }`, `name` = 그 언어의 `이용권 N장`), `custom_data: { userId }`.
     수량을 1 로 묶는 이유: 기본 범위가 1~100 이라 결제창에서 수량을 올리면 금액이 주문과 달라진다.
  2. 응답의 거래 ID(`txn_…`)를 **`purchases.payment_id` 로 쓴다.** 대기 행 삽입은 지금처럼 한 문장이고
     `provider='paddle'`, `currency`, `amount`, `tickets` 를 박는다.
  3. 응답: `{ provider: "paddle", paymentId, clientToken, environment }`.
- 순서가 포트원과 반대(거래 먼저, 행 나중)인 이유: 거래 ID 가 있어야 행을 만들 수 있다. 행 삽입이 실패하면
  거래 ID 가 브라우저로 나가지 않으므로 그 거래는 결제될 길이 없는 초안으로 남는다.
- 거래 ID 를 주문 ID 로 쓰는 이유: 웹훅의 `data.id` 와 완료 API 의 `paymentId` 가 같은 문자열이 되어
  `custom_data` 에 기대는 매핑이 없어진다. `payment_id` 는 원래 형식 검증 없는 문자열이고, 부분 유니크
  인덱스가 그대로 중복을 막는다.

### 결제창

- `@paddle/paddle-js` 로 Paddle.js 를 올리고 `Checkout.open({ transactionId, settings: { displayMode: "overlay", locale } })`.
  합계를 바꿀 수 있는 입력은 닫는다(`showAddDiscounts: false`, `showAddTaxId: false`) — 쿠폰도 B2B 도 팔지 않는다.
- 클라이언트 토큰과 환경은 주문 응답이 실어 보낸다. `NEXT_PUBLIC_` 을 쓰지 않는 판단(config.ts 주석)을 잇는다.
- 모바일도 오버레이라 페이지를 떠나지 않는다. `/api/payments/return` 은 포트원 전용으로 그대로다.
- 이벤트: `checkout.completed` → 완료 API → 완료 화면. `checkout.closed` → 문구 없이 버튼만 되살린다
  (포트원의 사용자 취소와 같은 판단).
- 결제창이 완료를 알린 뒤에는 **모르는 것을 실패로 띄우지 않는다.** 완료 API 가 `not_paid`(아직 캡처 전)든
  5xx·401·네트워크 오류든 2초 간격으로 다섯 번까지 다시 묻고, 그래도 확정을 못 보면 "결제를 확인하는 중"
  문구를 띄운다. 웹훅이 뒤이어 적립한다. 실패로 보는 것은 서버가 분명히 판정한
  `amount_mismatch`·`currency_mismatch`·`not_found` 뿐이다.
- 화면: Paddle 시장에서는 결제수단 목록 대신 "다음 단계의 Paddle 결제창에서 고른다" 는 안내 한 칸을 둔다.
  주문 내역 아래에 "Paddle 이 판매자" 고지를 둔다(Paddle 의 MoR 고지 요건).

## 4. 확정 — 돈이 움직이는 길은 여전히 하나

완료 API·포트원 모바일 착지·포트원 웹훅·**Paddle 웹훅**이 전부 `confirmPayment(paymentId, deps)` 를 지난다.

- `confirm.ts` 는 제공자를 모른다. `lookupPayment(order)` 가 제공자 중립의 조회 결과를 돌려준다:
  `{ state: "paid" | "dead" | "waiting", currency, total, transactionId }`.
- 상태를 세 갈래로 접는 `switch + never` 는 각 제공자 파일로 내려간다 — 포트원 7개 상태, Paddle 7개 상태.
  Paddle: `paid`·`completed` → paid, `canceled` → dead, `draft`·`ready`·`billed`·`past_due` → waiting.
- `deps.ts` 가 `order.provider` 로 조회를 가른다(`switch + never`).
- 대조 기준은 주문 행이다: `payment.currency === order.currency`, `payment.total === order.amount`.
  웹훅 본문의 금액은 읽지 않는다 — 포트원과 같이 **항상 제공자 API 로 다시 조회**한다.
- 적립은 기존 `confirmPurchaseAndCredit` CTE 그대로다. `WHERE payment_id = $1 AND status = 'pending'` 이
  웹훅과 완료 API 의 경합을 가른다 — 이긴 쪽만 적립한다. **이벤트 ID 테이블을 만들지 않는다.**
- **불일치 경보**: 결제는 됐는데 금액·통화가 주문과 다르면 행을 내리고 운영 메일(`[결제 불일치]`)을 보낸다.
  돈은 잡혔는데 이용권은 없는 유일한 자리라 로그에만 두지 않는다. `markPurchaseFailed` 가 "이번에 내렸는가" 를
  돌려주므로, 같은 결제의 웹훅이 다시 와도 메일은 한 번이다. 포트원 결제에도 같이 적용된다. 자동 환불은 하지 않는다.
- `provider_txn_id` 에는 Paddle 도 거래 ID 를 다시 적는다(같은 값). 열의 뜻("제공자 콘솔에서 되짚는 ID")이 유지된다.

### Paddle 웹훅 `POST /api/payments/paddle/webhook`

- 서명: `Paddle-Signature: ts=…;h1=…`. `HMAC-SHA256(secret, ts + ":" + rawBody)` 를 직접 계산해
  `timingSafeEqual` 로 견준다. `h1` 이 여럿이면(시크릿 교체 중) 하나만 맞아도 통과. `ts` 가 5분 넘게
  어긋나면 거부. 서버 SDK 는 넣지 않는다 — 20줄이고, 테스트가 벡터를 고정한다.
- 재전송된 본문이 다시 와도 해롭지 않다: 적립은 상태 전이라 한 번뿐이고, 조회는 Paddle 에 다시 묻는다.
- 이벤트:
  - `transaction.paid`·`transaction.completed` → `confirmPayment(data.id)`.
  - `adjustment.updated`(+`created`) 이고 `action: "refund"`, `status: "rejected"` → 환불 거절 처리(§5).
  - 나머지는 200.
- 상태코드 규칙은 포트원 웹훅과 같다(200 끝 · 400 받을 수 없음 · 500 다시 보내 달라). 시크릿이 없으면 503.

## 5. 환불

규칙(7일 · 남은 장수 · `결제액 − 쓴 장수 × 단가`)은 그대로고, 단가만 통화별이다:
`refundAmount({ amount, tickets, remaining, currency })`.

실행 순서도 그대로다: **DB 한 문장(`executeRefund`) → 제공자 호출 → 기록·메일.**

| | 포트원 | Paddle |
|---|---|---|
| 제공자 호출 | `POST /payments/{id}/cancel` | `POST /adjustments` (`action: "refund"`) |
| 전액 | `amount` 생략 | `type: "full"` |
| 부분 | `amount` | `type: "partial"`, `items: [{ item_id, type: "partial", amount }]` — `item_id` 는 거래 조회의 `details.line_items[0].id`(최상위 `items[]` 에는 ID 가 없다) |
| 성공의 뜻 | 취소 끝 | 접수(`pending_approval`). 샌드박스는 10분마다 자동 승인 |
| 사용자 화면 | "환불이 완료됐어요" | "환불을 접수했어요"(`pending: true`) |
| 호출 실패 | `refund_failed_at` + 열린 티켓 + 메일 | 같다 |

- Paddle 은 거래가 `completed` 여야 환불을 받는다. 결제 직후 몇 초(`paid`)에 환불을 누르면 호출이 실패해
  기존 실패 경로로 간다 — 운영자가 대시보드에서 마저 한다. 이 틈을 위한 재시도는 만들지 않는다.
- **거절 웹훅**: `markRefundRejected(paymentId)` 가 `refund_failed_at IS NULL` 인 refunded 행에만 시각을 찍고
  그 행을 돌려준다. 행이 나왔을 때만 열린 티켓과 운영 메일을 만든다 — 웹훅이 다시 와도 티켓은 하나다.
  티켓의 사유는 `기타` 로 채운다(`support_tickets` 는 환불 티켓의 사유가 NOT NULL 이다 — 0050).
  이용권은 되돌리지 않는다(운영자 판단).
- 환불 설정 확인(`configured`)은 그 결제의 제공자 것을 본다.
- 응답과 목록(`PurchaseOption`)에 `currency` 를 싣는다. 환불 탭은 금액을 **그 결제의 통화**로 찍는다.
- 운영자용 글(티켓 라벨·admin_note·메일)은 한국어 고정 그대로, 금액 표기와 제공자 이름만 따라간다.

## 6. 스키마

`purchases.provider`·`currency` 는 0007 부터 있고 `currency` 는 NOT NULL 이다. 2026-11-17 운영 DB 에는
`portone`/KRW 19행과 옛 `tosspayments`/KRW 2행이 있고 NULL 은 없다. 채울 것이 없으므로 **제약만 더한다**
(파일당 한 문장, 전부 추가형 — 지금 main 의 코드가 쓰는 값은 전부 통과한다):

- `0066_purchases_currency_check.sql` — `CHECK (currency IN ('KRW','JPY','USD'))`
- `0067_purchases_provider_check.sql` — `CHECK (provider IN ('tosspayments','portone','paddle'))`
- `0068_purchases_provider_not_null.sql` — `ALTER COLUMN provider SET NOT NULL`

`tosspayments` 는 옛 행을 보존하려고 허용값에 남긴다. 앱의 `Provider` 타입에는 없다 — 그 행은 `provider: null`
로 읽혀 확정·환불 경로에서 막다른 쪽에 접힌다(확정은 조회 없이 `not_paid` 로 물러나고 행은 그대로 두며,
환불 후보에서 빠진다).

적용은 **머지 직전**, 운영 순서는 "마이그레이션 → 푸시". 새 코드는 이 제약 없이도 동작한다.

## 7. 가격·통화 표기와 사전

- `src/lib/payments/currency.ts` — `CURRENCIES`, `Currency`, 소수 자리, `formatMoney(amount, currency)`
  → `₩1,000` · `¥150` · `$1.00`. `Intl` 을 쓰지 않는 기존 판단(하이드레이션)을 잇는다. `won.ts` 와 checkout 의
  `formatKrw` 는 사라진다.
- `pricing.ts` — `PRICES: Record<TicketPackageId, Record<Currency, number>>`. `getPackage(id, currency)`,
  `listPackages(currency)`, `unitPrice(currency)`. `packageOrderName` 은 사라지고 상품명은 common 사전의
  `tickets(n)` 에서 온다(포트원은 ko 고정 — KCP 결제창·명세서가 한국어다).
- common 사전에 `price(amount, currency)` 를 더한다 — 랜딩·홈·환불 탭이 쓰는 "말로 적는" 표기다.
  ko 는 KRW 를 `1,000원` 으로(지금 화면 그대로), ja 는 JPY 를 `150円` 으로, 나머지는 기호 표기.
  결제 화면은 지금처럼 기호 표기(`formatMoney`)다.
- 랜딩·홈의 가격 문구는 그 언어의 시장 통화로 찍힌다(`catalog.ts` 가 locale 을 받는다).
- checkout·support 사전의 금액 하드코딩("장당 1,000원")은 인자로 받는다.
- `no-hangul-in-ui.test.ts` 에서 `// P5: 통화·상품명.` 과 `"src/lib/payments/",` 를 지운다. 서버 전용 개발자
  오류 문구가 남는 파일(`portone.ts`·`paddle.ts`)은 기존 "서버 전용" 묶음에 파일 단위로 적는다 — 화면에
  나가는 글이 아니다.

## 8. 설정

| env | 뜻 |
|---|---|
| `PADDLE_ENV` | `sandbox` 또는 `production`. API 주소와 Paddle.js 환경을 가른다 |
| `PADDLE_API_KEY` | 서버 API 키. 브라우저로 내보내지 않는다 |
| `PADDLE_CLIENT_TOKEN` | Paddle.js 용 공개 토큰. 주문 응답으로 내려간다 |
| `PADDLE_WEBHOOK_SECRET` | 알림 대상의 서명 시크릿 |
| `PADDLE_PRODUCT_ID` | "이용권" 상품 ID(`pro_…`) |

- 읽는 곳은 `src/lib/payments/paddle-config.ts` 하나. 다섯 중 하나라도 없으면 Paddle 시장의 결제 화면이
  "결제를 준비 중입니다" 로 잠긴다(포트원의 `availableMethods` 와 같은 판단 — 확정할 수 없으면 열지 않는다).
- 실제 값은 `.env.local`·`.env.production.local`·호스팅 환경변수에만 둔다. `.env.example` 에는 이름과 설명만.

### 사용자가 Paddle 대시보드에서 할 일

1. 샌드박스 계정(sandbox-vendors.paddle.com). 운영은 판매자 심사 뒤.
2. 상품 하나 — 구매자가 결제창에서 보는 이름이라 영어로(예: `Saju Tickets`), 세금 분류는 디지털 상품.
3. Developer tools → Authentication: API 키, 클라이언트 토큰.
4. Developer tools → Notifications: 대상 `<APP_ORIGIN>/api/payments/paddle/webhook`,
   이벤트 `transaction.paid`·`transaction.completed`·`adjustment.created`·`adjustment.updated`.
5. Checkout settings: 기본 결제 링크(`<APP_ORIGIN>/en/checkout`), 운영은 도메인 승인.
6. 위챗페이를 열려면 Checkout settings 의 결제수단 토글.

## 9. 테스트와 검증

- 단위(TDD, 네트워크·env 주입): 시장 매핑, 가격표, 통화 표기, Paddle 클라이언트(거래 생성·조회·환불·오류),
  서명 검증(고정 벡터·시각 어긋남·다중 h1), 확정(제공자별 조회·통화 불일치·경합 재확인), 주문 핸들러(두 제공자),
  Paddle 웹훅 핸들러, 환불 핸들러(제공자 분기·거절), 환불 규칙(통화별 단가), 사전 키.
- 경합: `confirmPayment` 의 "markPaid false → 다시 읽기" 테스트가 제공자와 무관하게 유지된다.
- 실결제(키가 생긴 뒤): 로컬 `saju-dev` 에서 `/ja/checkout`·`/en/checkout` 샌드박스 결제,
  로컬 시크릿으로 직접 서명한 웹훅을 완료 API 와 겹쳐 보내 한 번만 적립되는지 확인, 환불 한 건.
  개발 DB 가 운영 DB 라 샌드박스 구매 행이 심사용 계정에 남는다 — 검증 뒤 환불로 닫는다.
- `/ko/checkout` 은 서버 렌더 HTML 이 변경 전과 같은 문구·금액을 내는지 본다.

### 샌드박스에서 꼭 확인할 것 (문서만 보고 쓴 부분)

키 없이 구현해 Paddle API 를 실제로 부른 적이 없다. 2026-11-17 독립 리뷰가 짚은 미검증 지점이다.

- `POST /transactions` 가 카탈로그 없는 가격의 `tax_mode`·`quantity` 를 받는지.
- 거래 조회의 `details.totals.total` 이 세금 포함가(우리 `amount`)와 같은지 — 다르면 전부 불일치 경보로 간다.
- 대시보드의 자동 통화 변환이 켜져 있어도 `currency_code` 를 못 박은 거래가 그 통화로 청구되는지.
- 부분 환불의 `details.line_items[0].id`·`tax_mode: internal` 을 `POST /adjustments` 가 받는지.
- 잘못된 토큰·미승인 도메인에서 Paddle.js 가 `checkout.closed` 없이 멈추는지(결제 버튼이 갇힌다).
- 리다이렉트형 결제수단이 기본 결제 링크(`?_ptxn=`)로 돌아오는지 — 온다면 그 페이지에서 Paddle.js 를 올려야 한다.

## 10. 하지 않는 것

- 알리페이·CNY 가격, 구독, 쿠폰.
- 환불 승인 대기 상태(`refund_requested`)와 거절 시 이용권 자동 복구.
- 금액 불일치 결제의 자동 취소(기존 백로그 그대로).
- 약관·환불정책 페이지의 다국어화(Paddle 운영 심사에 필요할 수 있다 — 후속).
- 구매자 이메일을 Paddle 결제창에 미리 채우기.
- 주문 생성의 속도 제한(주문마다 Paddle 초안 거래가 하나 생긴다 — 후속).
- 환불 탭 정책 줄의 "장당 얼마" 를 결제 통화별로 가르기(지금은 화면 언어의 시장 통화 — 줄마다의 금액은 결제 통화로 맞다).
