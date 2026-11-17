import type { Paddle } from "@paddle/paddle-js";
import type { PaddleOrder } from "@/lib/payments/order";

/** completed: 결제창이 결제 완료를 알렸다. closed: 사용자가 결제하지 않고 닫았다. */
export type PaddleCheckoutResult = "completed" | "closed";

/**
 * Paddle 결제창(오버레이)을 열고, 끝날 때까지 기다린다.
 *
 * 서버가 만든 거래 ID 만 넘긴다 — 금액·통화·상품명은 그 거래에 이미 박혀 있어 브라우저가
 * 바꿀 수 없다. 모바일에서도 페이지를 떠나지 않으므로 포트원의 착지 라우트 같은 자리가 필요 없다.
 *
 * 동적 import 인 이유: Paddle.js 로더를 원화(포트원) 결제 화면의 번들에 싣지 않는다.
 *
 * 여기서 "completed" 는 결제창의 말일 뿐이다. 적립은 완료 API 가 Paddle 에 다시 조회한 뒤에
 * 한다 — 이 이벤트를 흉내 내도 얻을 것이 없다.
 */
export async function openPaddleCheckout(
  order: PaddleOrder,
  locale: string,
): Promise<PaddleCheckoutResult> {
  const { initializePaddle, CheckoutEventNames } = await import("@paddle/paddle-js");

  return new Promise<PaddleCheckoutResult>((resolve, reject) => {
    let settled = false;
    let paddle: Paddle | undefined;
    const finish = (result: PaddleCheckoutResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    // 다시 결제를 누르면 이 호출이 또 일어난다. 로더가 이미 초기화된 인스턴스에는
    // Update 를 불러 콜백만 갈아 끼우므로 스크립트가 두 번 붙지 않는다.
    initializePaddle({
      environment: order.environment,
      token: order.clientToken,
      eventCallback: (event) => {
        if (event.name === CheckoutEventNames.CHECKOUT_COMPLETED) {
          // 완료를 먼저 확정하고 닫는다 — close 가 내는 closed 이벤트가 "닫음" 으로 읽히면 안 된다.
          finish("completed");
          paddle?.Checkout.close();
        } else if (event.name === CheckoutEventNames.CHECKOUT_CLOSED) {
          finish("closed");
        }
      },
    }).then((instance) => {
      // 스크립트를 못 올렸다(차단·오프라인). 로더는 던지지 않고 undefined 를 준다.
      if (!instance) {
        reject(new Error("Paddle.js unavailable"));
        return;
      }
      paddle = instance;
      instance.Checkout.open({
        transactionId: order.paymentId,
        settings: { displayMode: "overlay", locale },
      });
    }, reject);
  });
}
