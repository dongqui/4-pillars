# Phase 4 - 결제

> 상태: ✅ 완료 / 🚧 진행 중 / ⬜ 대기

## ✅ ISSUE-014. 결제 연동 (단건 구매)

포트원 v2 + **NHN KCP 채널 하나**(카드·네이버페이·카카오페이·토스페이). 설계: `docs/superpowers/specs/2026-09-06-portone-kcp-design.md`.

이력: 2026-08-11 포트원 최초 연동 → 08-12 KG이니시스 단일 채널 → 08-20 이니시스가 구매자 휴대폰을 요구해 토스페이먼츠 직결로 교체 → **2026-09-06 토스 심사 지연으로 포트원 + KCP 로 복귀.** 토스 코드는 커밋 `11483ff`~`0386ba1` 사이에 있다.

- 주문 생성 → 결제창(포트원이 승인까지) → 완료 API(PC) / 착지 라우트(모바일) / 웹훅 삼중 확정. 판단은 언제나 포트원 조회 API 결과다. 금액은 `purchases.amount` 로만 대조한다.
- 노출 수단은 `PORTONE_METHODS` env 가 정한다. 간편결제는 포트원 콘솔의 KCP 채널에 제휴가 켜진 뒤에만 켠다 — 계약 없이 켜면 화면에는 뜨고 결제창에서 실패한다.
- 배포 전 체크: `.env.production.local`·호스팅 env 의 옛 `PORTONE_CHANNEL_KEY_INICIS` 를 `PORTONE_CHANNEL_KEY_KCP` 로 바꿔 채우고, `PORTONE_WEBHOOK_SECRET` 을 콘솔 값과 맞춘다(없으면 결제 화면이 잠긴다). 간편결제는 KCP 채널에 제휴가 켜진 뒤에만 `PORTONE_METHODS` 에 넣는다.
- 주문 ID 는 `saju` + 32자(하이픈 없는 uuid). KCP 가 영숫자 40자만 받는다. 옛 `saju-…` 행은 그대로다.
- 구매자 정보는 이름·이메일만 보낸다. 휴대폰은 없다 — KCP 가 실제로 요구하면 입력 UI 는 별건.
- 환불·취소 API 는 범위 밖. 당분간 포트원 콘솔에서 수동으로 한다(아래).
- **채널은 반드시 KCP V2 모듈이어야 한다.** 콘솔 채널 추가에서 결제 모듈을 `일반/정기결제 · V2`(PG Provider `kcp_v2`)로 고른다. V1 모듈(`kcp`) 채널키를 넣으면 V2 SDK 가 어떤 파라미터를 보내도 "요청을 파싱하는 과정에서 에러 — KCP 에 대해 지원하지 않는 기능" 으로 거절한다(2026-09-11 확인).
- 2026-09-11 테스트 채널(`nhn 사주 v2`, 공용 MID T0000)로 확인: 카드 결제창이 구매자 이름·이메일만으로 열린다 — 이니시스와 달리 휴대폰을 요구하지 않는다. 카드 인증 뒤 승인 → 완료 API → 조회 → `purchases.status=paid` + 이용권 1장 적립까지 한 번에 통과했다(테스트 결제, `provider_txn_id` 기록됨). 카카오페이 창은 아직 안 띄워 봤다.

### 환불 처리 (수동)

`isPaid` 는 `purchases.status = 'paid'` 로만 판정한다(`src/lib/profiles/store.ts`). 포트원
콘솔에서 환불만 누르면 이 컬럼이 바뀌지 않아 고객은 리포트를 계속 볼 수 있다.
`Transaction.Cancelled` 웹훅은 현재 `Transaction.Paid` 가 아닌 이벤트로 분류돼 200 으로
그냥 흘려보낸다(`src/app/api/payments/webhook/_lib/handler.ts`) — 자동으로 반영되지 않는다.

콘솔에서 환불한 뒤, 반드시 아래를 수동으로 실행해 행을 내린다:

```sql
UPDATE purchases
   SET status = 'refunded'
 WHERE payment_id = '<포트원 paymentId>'
   AND status = 'paid';
```

### 정산 안 된 결제 찾기 (리컨실리에이션)

`getPayment` 지속 실패, 포트원 웹훅 재시도 만료, `markPaid` 도중 DB 장애 등으로
포트원은 `PAID`인데 우리 DB 는 `pending`에 갇힌 행이 생길 수 있다. 아래로 후보를 찾는다:

```sql
SELECT payment_id, created_at
  FROM purchases
 WHERE status = 'pending'
   AND created_at < now() - interval '1 hour';
```

걸린 각 건은 포트원 콘솔(또는 API)에서 실제 상태를 다시 확인한 뒤에만 "포기된 주문"으로
단정한다 — 위 조건만으로는 진행 중인 가상계좌 입금 대기와 구분되지 않는다.

## 🚧 ISSUE-014b. 해외 결제 (Paddle)

ja 는 엔화, en·zh 는 달러로 Paddle 이 받는다. 원화(ko)는 위의 포트원 그대로다.
설계: `docs/superpowers/specs/2026-11-06-paddle-payments-design.md`.

- 언어가 통화를, 통화가 제공자를 정한다(`src/lib/payments/market.ts`). 화면이 보여 준 통화가 그대로 청구된다.
- 가격표는 코드가 소유한다(`pricing.ts`). Paddle 에는 상품 하나만 두고, 금액은 거래마다 세금 포함가로 실어 보낸다.
- 주문 ID 는 Paddle 거래 ID(`txn_…`)다. `purchases.payment_id` 에 그대로 들어간다.
- 확정은 포트원과 같은 `confirmPayment` 를 지난다. 웹훅 본문은 믿지 않고 Paddle API 로 다시 조회한다.
- 환불은 지원 모달의 "환불 요청" 이 그대로 실행한다. Paddle 은 접수만 되고 승인이 뒤따른다
  (샌드박스는 10분마다 자동 승인). 거절되면 `adjustment.updated` 웹훅이 열린 티켓과 [환불 실패] 메일을 만든다.
- 2026-11-17 현재 키가 없어 샌드박스 실결제는 아직 하지 못했다. 단위 테스트와 서버 렌더까지만 확인했다.
- 2026-11-25 main 에 머지하고 0066~0068 을 DB 에 적용했다(기존 21행 위반 0건 확인). 키는 여전히 없다 — 아래 대시보드 할 일을 마친 뒤 샌드박스로 결제·부분 환불·거절 웹훅을 한 번씩 밟는다.

### Paddle 대시보드에서 할 일

1. 샌드박스 계정(sandbox-vendors.paddle.com). 운영은 판매자 심사 뒤 vendors.paddle.com.
2. Catalog > Products 에 상품 하나. 구매자가 결제창에서 보는 이름이라 영어로 짓고(예: `Saju Tickets`),
   세금 분류는 디지털 상품(Standard digital goods). 가격은 만들지 않는다.
3. Developer tools > Authentication 에서 API 키와 클라이언트 토큰.
4. Developer tools > Notifications 에 대상 `<APP_ORIGIN>/api/payments/paddle/webhook`.
   이벤트는 `transaction.paid`·`transaction.completed`·`adjustment.created`·`adjustment.updated`.
5. Checkout > Checkout settings 의 기본 결제 링크(Default payment link)를 `<APP_ORIGIN>/en/checkout` 으로.
   운영은 도메인 승인이 필요하다. 이 값이 없으면 거래 생성이 거절된다.
6. 위챗페이를 열려면 같은 화면의 결제수단 토글. 알리페이는 CNY 가격과 승인이 필요해 하지 않는다.
7. 다섯 값을 env 에 넣는다 — 이름은 `.env.example` 의 `PADDLE_*`. 값은 어떤 파일에도 옮겨 적지 않는다.

### 배포 순서

마이그레이션(0066~0068) → 푸시. 세 문장 다 추가형이라 옛 코드가 도는 동안 걸어도 안전하다.
Paddle env 가 없는 채로 배포해도 원화 결제는 그대로고, ja·en·zh 의 결제 화면만 "준비 중" 으로 잠긴다.

### 환불이 실패·거절됐을 때 (수동)

DB 는 이미 `refunded` 고 이용권은 빠져 있다(`refund_failed_at` 이 찍힌다). 둘 중 하나를 한다:

- Paddle 대시보드에서 그 거래를 수동 환불한다. DB 는 건드리지 않는다.
- 환불하지 않기로 했으면 이용권을 되돌린다 — `status` 를 `paid` 로, 지갑·원장을 수기로 맞춘다.

### 정산 안 된 결제 찾기

위 포트원 절의 쿼리가 그대로 쓰인다(`provider = 'paddle'` 로 좁힌다). 걸린 건은 Paddle 대시보드에서
거래 상태를 확인한다 — `completed` 인데 우리 쪽이 `pending` 이면 웹훅이 닿지 않은 것이다.

## ⬜ ISSUE-015. 유료 리포트 콘텐츠 (F006)

- 성격 / 직업 / 재물 / 연애 / 결혼 / 인간관계 / 용신 분석 / 대운 분석
- 룰 기반 콘텐츠(ISSUE-010) 확장
