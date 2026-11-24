import type { ConfirmDeps, MismatchReport } from "./confirm";
import { formatMoney, parseCurrency } from "./currency";
import type { PaymentLookup } from "./lookup";
import type { Provider } from "./market";
import { lookupPaddle } from "./paddle";
import { lookupPortOne } from "./portone";
import { findOrderByPaymentId, markPurchaseFailed } from "./store";
import { confirmPurchaseAndCredit } from "@/lib/tickets/wallet";
import { composeMismatchMail } from "@/lib/support/mail";
import { createSupportMailer } from "@/lib/support/mailer";

/**
 * 주문 행의 제공자에게 묻는다. switch + never 라 제공자를 추가하면 여기서 컴파일이 깨진다 —
 * 조회할 곳이 없는 제공자의 주문이 조용히 만들어지는 일을 막는다.
 */
function lookupPayment(target: { paymentId: string; provider: Provider }): Promise<PaymentLookup> {
  switch (target.provider) {
    case "portone":
      return lookupPortOne(target.paymentId);
    case "paddle":
      // Paddle 은 거래 ID 가 곧 우리 주문 ID 다(주문 생성이 그렇게 박는다).
      return lookupPaddle(target.paymentId);
    default: {
      const exhaustive: never = target.provider;
      return exhaustive;
    }
  }
}

/**
 * 불일치 경보를 운영 메일로 보낸다. 메일 설정이 없으면 건너뛴다 — 로그는 confirm.ts 가 이미 남겼다.
 *
 * 제공자가 말한 통화가 우리가 모르는 것이면 숫자와 코드를 그대로 적는다(최소 단위인지조차 알 수 없다).
 */
async function reportMismatch(r: MismatchReport): Promise<void> {
  const mailer = createSupportMailer();
  if (!mailer) {
    console.warn("[confirmPayment] no mailer; mismatch not reported", r.paymentId);
    return;
  }
  const actualCurrency = parseCurrency(r.actual.currency);
  await mailer.send(
    composeMismatchMail({
      kind: r.kind,
      paymentId: r.paymentId,
      userId: r.userId,
      provider: r.provider,
      expected: formatMoney(r.expected.amount, r.expected.currency),
      actual: actualCurrency
        ? formatMoney(r.actual.amount, actualCurrency)
        : `${r.actual.amount} ${r.actual.currency}`,
    }),
  );
}

/**
 * 프로덕션 확정 의존성. 완료 API·모바일 착지 라우트·웹훅(포트원·Paddle)이 같은 조합을 쓴다.
 *
 * route.ts 가 아니라 여기 두는 이유: Next.js 는 route 파일이 HTTP 메서드와 정해진
 * 설정값 외의 것을 export 하면 빌드에서 거부한다. 세 곳이 공유하는 값은 lib 에 있어야 한다.
 *
 * payments 와 tickets 를 잇는 유일한 지점이기도 하다 — confirm.ts 는 이용권을
 * 모르고, wallet.ts 는 제공자를 모른다. 조립은 여기서만 한다.
 */
export const confirmDeps: ConfirmDeps = {
  findOrder: (paymentId) => findOrderByPaymentId(paymentId),
  lookupPayment,
  markPaid: (a) => confirmPurchaseAndCredit(a),
  markFailed: (paymentId) => markPurchaseFailed(paymentId),
  reportMismatch,
};
