import type { Currency } from "./currency";
import type { PaymentLookup } from "./lookup";
import type { Provider } from "./market";
import type { PendingOrder } from "./store";

export type ConfirmFailure = "not_found" | "not_paid" | "amount_mismatch" | "currency_mismatch";

export type ConfirmResult =
  | { ok: true; kind: "confirmed" | "already" }
  | { ok: false; kind: ConfirmFailure };

/**
 * 결제는 됐는데 주문과 맞지 않는다. 돈은 제공자에게 잡혀 있고 이용권은 적립되지 않았다 —
 * 사람이 환불하거나 수기로 적립해야 한다.
 */
export interface MismatchReport {
  kind: "amount_mismatch" | "currency_mismatch";
  paymentId: string;
  userId: string;
  provider: Provider;
  /** 주문 행이 기대한 값. */
  expected: { amount: number; currency: Currency };
  /** 제공자가 말한 값. 통화는 닫힌 집합 밖일 수 있어 문자열 그대로다. */
  actual: { amount: number; currency: string };
}

export interface ConfirmDeps {
  findOrder(paymentId: string): Promise<PendingOrder | null>;
  /**
   * 제공자 조회 API. 읽기만 한다 — 포트원도 Paddle 도 결제창이 승인까지 끝내므로 서버가
   * 상태를 바꾸는 호출은 없다. 완료 API·모바일 착지·웹훅이 전부 같은 구현을 쓴다.
   *
   * 어느 제공자에 물을지는 주문 행이 정한다(deps.ts 가 가른다). 여기는 접힌 결과만 본다.
   */
  lookupPayment(target: { paymentId: string; provider: Provider }): Promise<PaymentLookup>;
  /**
   * 갱신된 행이 있으면 true. false 는 이미 다른 경로가 확정했다는 뜻이다.
   * 프로덕션 구현(deps.ts)은 확정과 이용권 적립을 한 문장으로 처리한다 —
   * 이 함수가 true 를 돌려줬다는 것은 적립까지 끝났다는 뜻이다.
   */
  markPaid(a: { paymentId: string; transactionId: string | null }): Promise<boolean>;
  /** 이번 호출이 행을 내렸으면 true. 이미 내려가 있었으면 false (store.ts 의 markPurchaseFailed). */
  markFailed(paymentId: string): Promise<boolean>;
  /**
   * 불일치를 운영자에게 알린다. 행을 처음 내린 호출에서만 불린다 — 같은 결제의 웹훅이 다시 와도
   * 알림은 한 번이다. 던져도 확정 결과는 바뀌지 않는다(여기서 삼키고 로그만 남긴다).
   */
  reportMismatch(r: MismatchReport): Promise<void>;
}

/**
 * 결제 확정. 완료 API·모바일 착지 라우트·웹훅(포트원·Paddle)이 공유하는 유일한 경로다.
 *
 * 제공자를 모른다 — 조회 결과는 lookup.ts 의 공통 모양으로 접혀서 온다. 제공자마다 다른
 * 상태 이름을 세 갈래로 접는 일은 각 제공자 파일(portone.ts·paddle.ts)이 한다.
 *
 * 소유 확인을 하지 않는 이유: 웹훅에는 세션이 없다. 호출자(완료 API·착지 라우트)가
 * 먼저 주문의 userId 를 세션과 대조하고 나서 이 함수를 부른다.
 *
 * 금액·통화 대조의 기준은 제공자가 아니라 주문 행이다 — 주문 생성 시점에 서버가
 * 박아 둔 값이라 브라우저가 손댈 수 없다.
 */
export async function confirmPayment(
  paymentId: string,
  d: ConfirmDeps,
): Promise<ConfirmResult> {
  const order = await d.findOrder(paymentId);
  if (order === null) return { ok: false, kind: "not_found" };

  // 이미 확정된 주문에 제공자를 다시 부르지 않는다 — 웹훅과 완료 API 가 겹칠 때
  // 같은 결제 건을 두 번 조회할 이유가 없다.
  if (order.status === "paid") return { ok: true, kind: "already" };

  // 제공자나 통화를 모르는 행(옛 tosspayments 등)은 물을 곳도 대조할 기준도 없다.
  // 행을 내리지 않고 물러난다 — 이 경로가 손댈 행이 아니다.
  if (order.provider === null || order.currency === null) return { ok: false, kind: "not_paid" };

  // 여기서 던지는 예외는 삼키지 않는다. 일시 장애를 "미결제"로 접으면 돈은 받고
  // 이용권은 안 들어온 채 조용히 끝난다 — 호출자가 5xx 로 올려 재시도를 유도해야 한다.
  const { provider, currency } = order;
  const payment = await d.lookupPayment({ paymentId, provider });

  /**
   * 불일치한 주문을 내리고, 이번에 처음 내렸으면 운영자에게 알린다.
   *
   * 이 경로는 "돈은 잡혔는데 이용권은 없는" 유일한 자리다. 로그에만 남기면 사용자가 문의하기 전까지
   * 아무도 모른다 — 특히 Paddle 은 결제창 안에서 합계가 달라질 여지가 포트원보다 넓다.
   */
  const failMismatch = async (kind: MismatchReport["kind"]): Promise<void> => {
    const first = await d.markFailed(paymentId);
    if (!first) return;
    try {
      await d.reportMismatch({
        kind,
        paymentId,
        userId: order.userId,
        provider,
        expected: { amount: order.amount, currency },
        actual: { amount: payment.total, currency: payment.currency },
      });
    } catch (e) {
      console.error("[confirmPayment] mismatch report failed", paymentId, e);
    }
  };

  if (payment.state === "dead") {
    await d.markFailed(paymentId);
    return { ok: false, kind: "not_paid" };
  }
  // 아직 결제가 아니지만 죽지도 않았다. 행을 건드리지 않고 물러난다 —
  // 웹훅이 뒤이어 도착하면 그때 확정된다.
  if (payment.state === "waiting") return { ok: false, kind: "not_paid" };

  // 통화를 금액보다 먼저 본다 — 통화가 다르면 금액의 숫자는 견줄 수 없다(700엔 ≠ 7달러).
  if (payment.currency !== currency) {
    // 한 줄로 둔다 — 한글 검사(no-hangul-in-ui)는 console 이 시작하는 줄만 벗긴다.
    console.error(`[confirmPayment] 통화 불일치 paymentId=${paymentId} 주문=${order.currency} 결제=${payment.currency}`);
    await failMismatch("currency_mismatch");
    return { ok: false, kind: "currency_mismatch" };
  }

  // 돈은 받았는데 금액이 다른 상태다. 자동 취소는 하지 않는다 — 왜 어긋났는지에 따라 할 일이
  // 달라 사람이 본다. 행을 내리고 운영자에게 알린다.
  if (payment.total !== order.amount) {
    // 한 줄로 둔다 — 위와 같은 이유.
    console.error(`[confirmPayment] 금액 불일치 paymentId=${paymentId} 주문=${order.amount} 결제=${payment.total}`);
    await failMismatch("amount_mismatch");
    return { ok: false, kind: "amount_mismatch" };
  }

  const flipped = await d.markPaid({
    paymentId,
    transactionId: payment.transactionId,
  });
  if (flipped) return { ok: true, kind: "confirmed" };

  // false 는 "pending 이 아니었다"만 뜻한다 — paid 일 수도, refunded/failed 일 수도 있다.
  // 다시 읽어 확인한다: 다른 경로가 먼저 확정했으면 already 지만, 환불되거나 실패로
  // 내려간 행을 already 로 돌려주면 결제되지 않은 주문이 이용권을 지급받는다.
  const after = await d.findOrder(paymentId);
  if (after?.status === "paid") return { ok: true, kind: "already" };
  return { ok: false, kind: "not_paid" };
}
