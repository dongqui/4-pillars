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
      try {
        instance.Checkout.open({
          transactionId: order.paymentId,
          settings: {
            displayMode: "overlay",
            locale,
            // 결제창 안에서 합계를 바꿀 수 있는 입력을 닫는다. 할인 코드나 사업자 세금 번호로 합계가
            // 달라지면 돈은 잡히는데 우리 확정은 금액 불일치로 행을 내린다 — 쿠폰도 B2B 도 팔지 않는다.
            showAddDiscounts: false,
            showAddTaxId: false,
          },
        });
      } catch (e) {
        // open 이 동기적으로 던지면 아래 reject 인자로는 잡히지 않는다(그건 로더의 거절만 받는다).
        // 여기서 잡지 않으면 이 Promise 가 영영 끝나지 않아 결제 버튼이 "결제 중" 에 갇힌다.
        reject(e);
      }
    }, reject);
  });
}
