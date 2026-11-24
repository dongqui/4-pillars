import type { ApiErrorBody } from "@/app/api/_lib/respond";
import { z } from "zod";
import { t as common } from "@/i18n/messages/common";
import type { Currency } from "@/lib/payments/currency";
import type { Provider } from "@/lib/payments/market";
import { isRefundable, refundAmount } from "@/lib/payments/refund";
import type { RefundCandidate } from "@/lib/payments/refund-store";
import { NO_NAME, composeSupportMail } from "@/lib/support/mail";
import type { Mailer } from "@/lib/support/mailer";
import type { NewSupportTicket } from "@/lib/support/store";
import { BODY_MAX, REFUND_REASONS } from "@/lib/support/types";
import { purchaseLabel } from "@/lib/support/label";

const bodySchema = z.object({
  purchaseId: z.string().regex(/^\d+$/),
  reason: z.enum(REFUND_REASONS),
  body: z.string().trim().max(BODY_MAX).default(""),
});

export interface RefundDeps {
  userId: string | null;
  now: Date;
  /**
   * 그 결제의 제공자에게 환불을 걸 수 있는지(키가 있는지). 없으면 DB 를 건드리기 전에 막는다 —
   * 차감한 뒤엔 취소할 수 없다. 제공자마다 따로 본다: Paddle 키가 없다고 원화 환불이 막히면 안 된다.
   */
  configured(provider: Provider): boolean;
  checkLimit(userId: string): Promise<boolean>;
  getUser(userId: string): Promise<{ displayName: string | null; email: string | null } | null>;
  findCandidate(purchaseId: string, userId: string): Promise<RefundCandidate | null>;
  execute(a: { purchaseId: string; userId: string; amount: number; remaining: number; now: Date }): Promise<{ paymentId: string; remaining: number } | null>;
  /**
   * 제공자에게 돈을 돌려 달라고 한다. amount 가 없으면 전액이다.
   * 포트원은 그 자리에서 취소가 끝나고, Paddle 은 접수만 된다(승인은 뒤따른다).
   */
  cancel(provider: Provider, paymentId: string, o: { reason: string; amount?: number }): Promise<void>;
  markFailed(purchaseId: string): Promise<void>;
  insertTicket(t: NewSupportTicket): Promise<{ id: string; createdAt: string } | null>;
  mailer: Mailer | null;
  /** 응답 뒤로 미룰 일(next/server 의 after). 메일을 여기로 미루는 이유는 support 핸들러와 같다. */
  defer(task: () => Promise<void>): void;
}

/**
 * currency 를 같이 싣는다 — 화면은 금액을 그 결제의 통화로 찍어야 하고, 지금 언어의 통화와
 * 다를 수 있다(원화로 사고 영어 화면에서 환불하는 경우).
 *
 * pending 은 "돈이 아직 돌아가는 중" 이다: 제공자 호출이 실패해 운영자가 마저 처리하거나,
 * Paddle 처럼 접수만 되고 승인이 뒤따르는 경우. 화면은 둘 다 "접수했어요" 로 보여 준다.
 */
type Result = {
  status: number;
  body: { amount: number; currency: Currency; pending: boolean } | ApiErrorBody;
};

const BAD = { status: 400, body: { error: "badRequest" } } as const;
const NOT_REFUNDABLE = { status: 409, body: { error: "notRefundable" } } as const;

/** 운영자가 읽는 글의 제공자 이름과 "어디서 마저 하는가". */
const OPS: Record<Provider, { failed: string; fix: string }> = {
  portone: { failed: "포트원 취소 실패", fix: "콘솔에서 수동 취소" },
  paddle: { failed: "Paddle 환불 실패", fix: "대시보드에서 수동 환불" },
};

/**
 * 환불을 그 자리에서 끝낸다: 규칙 검사 → DB 차감(한 문장) → 제공자 환불 → 기록·메일.
 *
 * 제공자 실패를 DB 롤백으로 돌리지 않는다 — "돈은 안 나갔는데 이용권이 사라진" 상태는 운영자가
 * 콘솔에서 마저 하면 맞춰지지만, 반대("돈은 나갔는데 이용권이 남은")는 유저가 그 이용권을
 * 더 써 버릴 수 있어 되돌리기 어렵다. 유저에게는 pending 으로 "접수" 를 알린다.
 *
 * 제공자는 결제 행이 정한다(포트원·Paddle). 순서도 실패 처리도 같고, 다른 것은 둘뿐이다:
 * 어디에 환불을 거는가, 그리고 성공이 "끝" 인가 "접수" 인가.
 *
 * execute 가 던지는 경우(잔액 CHECK 롤백)는 잡지 않는다 — DB 가 바뀌지 않았으니 제공자도 티켓도
 * 없어야 하고, 라우트가 500 으로 옮긴다. 키 미설정은 execute 전에 503 으로 막는다(configured).
 *
 * execute 가 행을 돌려준 뒤에는 2xx 만 돌려준다 — DB 는 이미 refunded 라 500 을 받은 사용자가
 * 다시 눌러도 409 일 뿐이고, 운영자에게 갈 메일이 사라진다. markFailed·insertTicket 이 던져도
 * 로그만 남기고 메일까지 간다.
 */
export async function handleRefund(raw: unknown, d: RefundDeps): Promise<Result> {
  if (!d.userId) return { status: 401, body: { error: "unauthenticated" } };
  const userId = d.userId;

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return BAD;
  const input = parsed.data;

  if (!(await d.checkLimit(userId))) return { status: 429, body: { error: "retryLater" } };

  const user = await d.getUser(userId);
  if (!user) return { status: 401, body: { error: "unauthenticated" } };

  // 목록이 걸렀어도 실행 직전에 다시 본다 — 그 사이 7일이 지났거나 이용권을 썼을 수 있다.
  // 클라이언트가 보낸 금액은 받지 않는다(스키마에 없다). 여기서 읽은 행으로 계산한다.
  // 통화·제공자를 모르는 행(옛 tosspayments 등)은 isRefundable 이 이미 막지만, 타입을 좁히려고 같이 본다.
  const c = await d.findCandidate(input.purchaseId, userId);
  if (!c || c.remaining === null || c.currency === null || c.provider === null) return NOT_REFUNDABLE;
  if (!isRefundable(c, d.now)) return NOT_REFUNDABLE;
  const { currency, provider } = c;

  // 읽기까지는 해도 된다. 차감(execute) 전에만 막으면 된다.
  if (!d.configured(provider)) return { status: 503, body: { error: "refundUnavailable" } };

  const amount = refundAmount(c);
  const amountLabel = common("ko").price(amount, currency);

  const done = await d.execute({ purchaseId: c.purchaseId, userId, amount, remaining: c.remaining, now: d.now });
  if (!done) return NOT_REFUNDABLE;

  // 전액이면 amount 를 생략한다 — 포트원은 amount 없는 요청을 전액 취소로, Paddle 은 type: full 로 보낸다.
  const cancelArgs: { reason: string; amount?: number } =
    amount === c.amount ? { reason: input.reason } : { reason: input.reason, amount };

  let failure: string | null = null;
  try {
    await d.cancel(provider, done.paymentId, cancelArgs);
  } catch (e) {
    try {
      await d.markFailed(c.purchaseId);
    } catch (markError) {
      console.error("[refund] 실패 시각 기록 실패", c.purchaseId, done.paymentId, amount, markError);
    }
    const type = e instanceof Error && "type" in e && typeof e.type === "string" ? e.type : "unknown";
    const message = e instanceof Error ? e.message : String(e);
    failure = `${type}: ${message}`;
    console.error(`[refund] ${OPS[provider].failed}`, c.purchaseId, done.paymentId, failure);
  }

  const targetLabel = purchaseLabel(c.tickets, c.amount, currency);

  const ticket: NewSupportTicket = {
    userId,
    kind: "refund",
    targetKind: null,
    targetRef: null,
    targetLabel,
    purchaseId: c.purchaseId,
    refundReason: input.reason,
    body: input.body,
    replyEmail: user.email,
    status: failure ? "open" : "resolved",
    adminNote: failure
      ? `${OPS[provider].failed}(${failure}) — ${OPS[provider].fix}`
      : provider === "paddle"
        ? // 접수일 뿐이다. 거절되면 웹훅이 열린 티켓을 따로 만든다.
          `Paddle 환불 접수 ${amountLabel} — 승인 대기`
        : `자동 환불 ${amountLabel}`,
  };
  let saved: { id: string; createdAt: string } | null = null;
  try {
    saved = await d.insertTicket(ticket);
    if (!saved) console.warn("[refund] 티켓이 저장되지 않았다(열린 환불 요청과 충돌)", c.purchaseId);
  } catch (e) {
    console.error("[refund] 티켓 저장 실패", c.purchaseId, done.paymentId, amount, failure, e);
  }

  const mailer = d.mailer;
  if (!mailer) {
    console.warn("[refund] 메일 설정이 비어 있어 알림을 건너뜁니다", c.purchaseId);
  } else {
    const mail = composeSupportMail({
      ticketId: saved?.id ?? "-",
      createdAt: saved?.createdAt ?? d.now.toISOString(),
      kind: "refund",
      userId,
      userName: user.displayName ?? NO_NAME,
      email: user.email,
      targetLabel,
      paymentId: done.paymentId,
      refundReason: input.reason,
      refundAmountLabel: amountLabel,
      refundFailed: failure !== null,
      provider,
      body: input.body,
    });
    d.defer(async () => {
      try {
        await mailer.send(mail);
      } catch (e) {
        console.error("[refund] 알림 메일 실패", c.purchaseId, e);
      }
    });
  }

  // Paddle 은 성공해도 접수다 — 승인이 뒤따르므로 "돌아갔어요" 라고 말하지 않는다.
  return { status: 200, body: { amount, currency, pending: failure !== null || provider === "paddle" } };
}
