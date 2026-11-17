import type { ApiErrorBody } from "@/app/api/_lib/respond";
import { z } from "zod";
import {
  PAYMENT_METHOD_IDS,
  type PaymentChannel,
  type PaymentMethodId,
} from "@/lib/payments/config";
import {
  TICKET_PACKAGE_IDS,
  creditedTickets,
  getPackage,
} from "@/lib/payments/pricing";
import type { OrderResponse } from "@/lib/payments/order";
import type { Currency } from "@/lib/payments/currency";
import type { Provider } from "@/lib/payments/market";
import { resolveDisplayName } from "@/lib/auth/display-name";
import { safeNextPath } from "@/lib/nav/next-param";
import type { Locale } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";

// 타입은 src/lib/payments/order.ts 가 소유한다 — 여기서는 재수출만 해서
// 기존 import 경로(`_lib/handler`)를 깨지 않는다.
export type { OrderResponse };

// 금액과 장수를 받는 필드가 없는 것이 이 스키마의 요점이다 — 둘 다 서버 가격표에서만 온다.
// packageId·method 는 각자의 상수 배열을 그대로 받는다: 목록이 늘면 스키마도 같이 넓어진다.
// next 는 문자열로 받되 값은 믿지 않는다 (safeNextPath).
const createOrderSchema = z.object({
  packageId: z.enum(TICKET_PACKAGE_IDS),
  method: z.enum(PAYMENT_METHOD_IDS),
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
  /** next 가 비었을 때 보낼 홈의 언어. 라우트가 proxy 의 x-locale 에서 읽는다. */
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

/**
 * 이용권 충전 주문 생성.
 *
 * 프로필 소유 확인과 중복 결제 가드가 없는 것은 누락이 아니다 — 충전에는 대상
 * 프로필이 없고, 같은 패키지를 몇 번이든 다시 사는 것이 정상이다.
 */
export async function handleCreateOrder(
  raw: unknown,
  d: CreateOrderDeps,
): Promise<CreateOrderResult> {
  const parsed = createOrderSchema.safeParse(raw);
  if (!parsed.success) return { status: 400, body: { error: "badRequest" } };

  if (d.userId === null) return { status: 401, body: { error: "unauthenticated" } };

  const pkg = getPackage(parsed.data.packageId, "KRW");
  const storeId = d.getStoreId();
  const channel = d.getChannel(parsed.data.method);
  const origin = d.getAppOrigin();
  // 셋 중 하나라도 없으면 결제창을 열 수 없다. 장애가 아니라 미설정이라 503 이다.
  if (!storeId || !channel || !origin) {
    return { status: 503, body: { error: "paymentPreparing" } };
  }

  const buyer = await d.getBuyer(d.userId);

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
    userId: d.userId,
    paymentId,
    product: pkg.id,
    amount: pkg.amount,
    tickets: creditedTickets(pkg),
    currency: pkg.currency,
    provider: "portone",
  });

  const next = safeNextPath(parsed.data.next, d.locale);

  return {
    status: 200,
    next,
    body: {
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
