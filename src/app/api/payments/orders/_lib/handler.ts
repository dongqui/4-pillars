import type { ApiErrorBody } from "@/app/api/_lib/respond";
import { z } from "zod";
import {
  PAYMENT_METHOD_IDS,
  type PaymentChannel,
  type PaymentMethodId,
} from "@/lib/payments/config";
import { CURRENCIES, type Currency } from "@/lib/payments/currency";
import { providerFor, type Provider } from "@/lib/payments/market";
import type { PaddleEnvironment } from "@/lib/payments/paddle-config";
import {
  TICKET_PACKAGE_IDS,
  creditedTickets,
  getPackage,
  type TicketPackage,
} from "@/lib/payments/pricing";
import type { OrderResponse } from "@/lib/payments/order";
import { resolveDisplayName } from "@/lib/auth/display-name";
import { safeNextPath } from "@/lib/nav/next-param";
import type { Locale } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";

// 타입은 src/lib/payments/order.ts 가 소유한다 — 여기서는 재수출만 해서
// 기존 import 경로(`_lib/handler`)를 깨지 않는다.
export type { OrderResponse };

// 금액과 장수를 받는 필드가 없는 것이 이 스키마의 요점이다 — 둘 다 서버 가격표에서만 온다.
// packageId·currency·method 는 각자의 상수 배열을 그대로 받는다: 목록이 늘면 스키마도 같이 넓어진다.
//
// currency 는 화면이 보여 준 통화다. 서버가 쿠키의 언어로 다시 고르지 않는다 — 탭 두 개가
// 다른 언어면 쿠키와 화면이 갈라져 "본 가격 ≠ 청구 가격" 이 된다. 브라우저가 고를 수 있는 것은
// 닫힌 집합 안의 통화뿐이고, 그 통화의 금액은 여전히 서버 표에서 읽는다.
//
// currency 가 빠져도 method 가 있으면 원화로 본다 — 배포 전에 열어 둔 탭은 통화를 보내지 않는데,
// 그 화면은 어느 언어든 원화 가격과 결제수단 목록을 보여 주고 있었다. 결제수단을 고르는 화면은
// 원화 화면뿐이므로(Paddle 화면에는 method 가 없다) 이 추론이 본 가격과 어긋날 일이 없다.
//
// method 는 포트원(원화)일 때만 필요하다. Paddle 은 결제창이 수단을 고른다.
// next 는 문자열로 받되 값은 믿지 않는다 (safeNextPath).
const createOrderSchema = z.object({
  packageId: z.enum(TICKET_PACKAGE_IDS),
  currency: z.enum(CURRENCIES).optional(),
  method: z.enum(PAYMENT_METHOD_IDS).optional(),
  next: z.string().optional(),
});

export interface CreateOrderDeps {
  /** 세션이 없으면 null */
  userId: string | null;
  getStoreId(): string | null;
  getChannel(id: PaymentMethodId): PaymentChannel | null;
  getAppOrigin(): string | null;
  newPaymentId(): string;
  /** 결제창에 넘길 구매자. 행이 없거나 필드가 비어 있을 수 있다. */
  getBuyer(userId: string): Promise<{ displayName: string | null; email: string | null } | null>;
  createPending(i: {
    userId: string;
    paymentId: string;
    product: string;
    amount: number;
    tickets: number;
    currency: Currency;
    provider: Provider;
  }): Promise<void>;
  /**
   * Paddle 결제창을 여는 값. 설정이 덜 됐으면 null — 라우트가 paddleReady() 로 판단한다.
   * 토큰만 있고 웹훅 시크릿이 없는 식의 반쪽 설정으로는 열지 않는다(paddle-config.ts).
   */
  paddle: { clientToken: string; environment: PaddleEnvironment } | null;
  createPaddleTransaction(a: {
    amount: number;
    currency: Currency;
    name: string;
    userId: string;
  }): Promise<{ id: string }>;
  /** next 가 비었을 때 보낼 홈의 언어·Paddle 상품명의 언어. 라우트가 proxy 의 x-locale 에서 읽는다. */
  locale: Locale;
}

export interface CreateOrderResult {
  status: number;
  body: OrderResponse | ApiErrorBody;
  /**
   * 결제 후 돌아갈 자리. 200 일 때만 실린다.
   *
   * 응답 본문이 아니라 따로 내보내는 이유: 라우트가 이 값을 쿠키로 심는다
   * (order.ts 의 CHECKOUT_NEXT_COOKIE 주석 참조).
   */
  next?: string;
}

const BAD_REQUEST = { status: 400, body: { error: "badRequest" } } as const;
/** 결제창을 열 수 없다. 장애가 아니라 미설정이라 503 이다. */
const PREPARING = { status: 503, body: { error: "paymentPreparing" } } as const;

type Input = z.infer<typeof createOrderSchema>;
type Created = { status: 200; body: OrderResponse } | { status: number; body: ApiErrorBody };

/**
 * 이용권 충전 주문 생성.
 *
 * 통화가 제공자를 정한다(market.ts): 원화는 포트원, 엔·달러는 Paddle.
 *
 * 프로필 소유 확인과 중복 결제 가드가 없는 것은 누락이 아니다 — 충전에는 대상
 * 프로필이 없고, 같은 패키지를 몇 번이든 다시 사는 것이 정상이다.
 */
export async function handleCreateOrder(
  raw: unknown,
  d: CreateOrderDeps,
): Promise<CreateOrderResult> {
  const parsed = createOrderSchema.safeParse(raw);
  if (!parsed.success) return BAD_REQUEST;

  if (d.userId === null) return { status: 401, body: { error: "unauthenticated" } };
  const userId = d.userId;

  const currency = parsed.data.currency ?? (parsed.data.method !== undefined ? "KRW" : null);
  if (currency === null) return BAD_REQUEST;

  const pkg = getPackage(parsed.data.packageId, currency);
  const provider = providerFor(pkg.currency);

  let created: Created;
  switch (provider) {
    case "portone":
      created = await createPortOneOrder(parsed.data, pkg, userId, d);
      break;
    case "paddle":
      created = await createPaddleOrder(pkg, userId, d);
      break;
    default: {
      const exhaustive: never = provider;
      return exhaustive;
    }
  }
  if (created.status !== 200) return created;

  return { ...created, next: safeNextPath(parsed.data.next, d.locale) };
}

/** 포트원(NHN KCP). 우리가 주문 ID 를 발급하고, 브라우저가 그 ID 로 결제창을 연다. */
async function createPortOneOrder(
  input: Input,
  pkg: TicketPackage,
  userId: string,
  d: CreateOrderDeps,
): Promise<Created> {
  // 어느 수단으로 열지 모르면 채널을 고를 수 없다.
  if (input.method === undefined) return BAD_REQUEST;

  const storeId = d.getStoreId();
  const channel = d.getChannel(input.method);
  const origin = d.getAppOrigin();
  // 셋 중 하나라도 없으면 결제창을 열 수 없다.
  if (!storeId || !channel || !origin) return PREPARING;

  const buyer = await d.getBuyer(userId);

  // 이메일에는 대체값이 없다. 이름과 달리 아무 값이나 채우면 영수증이 아무 데도
  // 가지 않는다. 로그인이 이메일을 요구하게 됐으니(MissingEmailError) 비어 있는 것은
  // 그 규칙 이전에 가입한 행뿐이다 — 다시 로그인하면 채워진다.
  const email = buyer?.email?.trim();
  if (!email) {
    return { status: 409, body: { error: "emailMissing" } };
  }

  // 이름은 헤더에 쓰는 표시 이름을 그대로 쓴다 — 별도로 입력받지 않는다.
  // resolveDisplayName 을 거치는 이유: 빈 이름을 결제창에 넘기지 않기 위해서다.
  const fullName = resolveDisplayName({ displayName: buyer?.displayName ?? null }, d.locale);

  const paymentId = d.newPaymentId();
  // 행을 먼저 만들고 결제창을 연다 — 순서가 반대면 결제는 됐는데 대조할 주문이 없다.
  await d.createPending({
    userId,
    paymentId,
    product: pkg.id,
    amount: pkg.amount,
    tickets: creditedTickets(pkg),
    currency: pkg.currency,
    provider: "portone",
  });

  return {
    status: 200,
    body: {
      provider: "portone",
      storeId,
      paymentId,
      // 채널키와 판별자를 한 덩이로 넘긴다 — 따로 옮기면 payMethod 와
      // easyPayProvider 가 어긋난 조합을 만들 수 있다.
      ...channel,
      // 결제창·카드 명세서·포트원 콘솔에 뜨는 상품명. KCP 결제창이 한국어라 ko 고정이다.
      // 프로필 이름을 넣지 않는다 — 명세서에 타인의 이름이 남을 이유가 없다.
      orderName: common("ko").tickets(creditedTickets(pkg)),
      totalAmount: pkg.amount,
      currency: "CURRENCY_KRW",
      // 모바일은 결제창이 페이지를 떠난다. 돌아올 자리를 여기서 정한다.
      // 쿼리는 싣지 않는다 — 포트원이 자기 쿼리를 붙이고, 복귀 경로는 쿠키로 간다.
      // 언어와 무관하게 하나다: 기계 간 약속은 언어를 모른다. 언어는 확정 뒤 보낼
      // 화면에만 필요하고, 그건 복귀 핸들러가 locale 쿠키에서 읽는다.
      redirectUrl: `${origin}/api/payments/return`,
      customer: { fullName, email },
    },
  };
}

/**
 * Paddle. 서버가 거래를 만들고, 그 거래 ID 가 곧 우리 주문 ID 다.
 *
 * 순서가 포트원과 반대(거래 먼저, 행 나중)인 이유: 거래 ID 가 있어야 행을 만들 수 있다.
 * 행 삽입이 실패하면 예외가 올라가 거래 ID 가 브라우저로 나가지 않는다 — 그 거래는 결제될
 * 길이 없는 초안으로 Paddle 에 남을 뿐이고, "결제는 됐는데 대조할 주문이 없는" 상태는 생기지 않는다.
 *
 * 구매자 이메일을 요구하지 않는다 — Paddle 결제창이 직접 받고, 영수증도 Paddle 이 보낸다.
 */
async function createPaddleOrder(
  pkg: TicketPackage,
  userId: string,
  d: CreateOrderDeps,
): Promise<Created> {
  if (d.paddle === null) return PREPARING;

  const tickets = creditedTickets(pkg);
  const txn = await d.createPaddleTransaction({
    amount: pkg.amount,
    currency: pkg.currency,
    // 결제창과 영수증에 뜨는 품목 이름. 구매자가 읽는 글이라 화면 언어로 적는다.
    name: common(d.locale).tickets(tickets),
    userId,
  });

  await d.createPending({
    userId,
    paymentId: txn.id,
    product: pkg.id,
    amount: pkg.amount,
    tickets,
    currency: pkg.currency,
    provider: "paddle",
  });

  return {
    status: 200,
    body: {
      provider: "paddle",
      paymentId: txn.id,
      clientToken: d.paddle.clientToken,
      environment: d.paddle.environment,
    },
  };
}
