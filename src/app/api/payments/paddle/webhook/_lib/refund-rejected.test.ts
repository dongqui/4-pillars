import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RejectedRefund } from "@/lib/payments/refund-store";
import { REFUND_REASONS } from "@/lib/support/types";
import { handleRefundRejected, type RefundRejectedDeps } from "./refund-rejected";

const NOW = new Date("2026-11-17T09:00:00.000Z");

/** 13장 $8.50 결제에서 $5.50 을 환불하기로 했던 행. */
const rejected: RejectedRefund = {
  purchaseId: "9",
  userId: "7",
  amount: 850,
  currency: "USD",
  tickets: 13,
  refundAmount: 550,
};

let deferred: (() => Promise<void>)[] = [];
const runDeferred = () => Promise.all(deferred.splice(0).map((t) => t()));

function deps(over: Partial<RefundRejectedDeps> = {}): RefundRejectedDeps {
  deferred = [];
  return {
    now: NOW,
    markRejected: vi.fn(async () => rejected),
    getUser: vi.fn(async () => ({ displayName: "동진", email: "dj@example.com" })),
    insertTicket: vi.fn(async () => ({ id: "42", createdAt: NOW.toISOString() })),
    mailer: { send: vi.fn(async () => {}) },
    defer: (task) => {
      deferred.push(task);
    },
    ...over,
  };
}

const sentMail = (d: RefundRejectedDeps) =>
  (d.mailer!.send as ReturnType<typeof vi.fn>).mock.calls[0][0] as { subject: string; text: string };

let errorSpy: ReturnType<typeof vi.spyOn>;
let warnSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("handleRefundRejected", () => {
  it("거래 ID 로 실패 시각을 찍는다 — 거래 ID 가 곧 우리 주문 ID 다", async () => {
    const d = deps();
    expect(await handleRefundRejected("txn_01abc", "adj_01", d)).toBe(true);
    expect(d.markRejected).toHaveBeenCalledWith("txn_01abc");
  });

  it("열린 티켓 한 장을 만든다 — 운영자가 봐야 할 일이다", async () => {
    const d = deps();
    await handleRefundRejected("txn_01abc", "adj_01", d);
    expect(d.insertTicket).toHaveBeenCalledTimes(1);
    expect(d.insertTicket).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "7",
        kind: "refund",
        purchaseId: "9",
        targetLabel: "이용권 13장 · $8.50",
        replyEmail: "dj@example.com",
        status: "open",
      }),
    );
    // support_tickets 의 CHECK: kind='refund' 면 purchase_id 와 refund_reason 이 둘 다 NOT NULL 이다.
    // 사유를 비우면 INSERT 가 던져 티켓이 영영 안 생긴다(가짜 insertTicket 은 그걸 모른다).
    const inserted = vi.mocked(d.insertTicket).mock.calls[0][0];
    expect(inserted.purchaseId).not.toBeNull();
    expect(inserted.refundReason).not.toBeNull();
    expect(REFUND_REASONS).toContain(inserted.refundReason);
    const ticket = vi.mocked(d.insertTicket).mock.calls[0][0];
    expect(ticket.adminNote).toContain("adj_01");
    expect(ticket.adminNote).toContain("Paddle 환불 거절");
  });

  it("[환불 실패] 메일을 응답 뒤에 보낸다 — 돌려주지 못한 금액과 거래·조정 ID 를 적는다", async () => {
    const d = deps();
    await handleRefundRejected("txn_01abc", "adj_01", d);
    expect(d.mailer!.send).not.toHaveBeenCalled();
    await runDeferred();
    expect(d.mailer!.send).toHaveBeenCalledTimes(1);
    const mail = sentMail(d);
    expect(mail.subject).toContain("[환불 실패]");
    expect(mail.text).toContain("환불액: $5.50");
    expect(mail.text).toContain("결제 ID: txn_01abc");
    expect(mail.text).toContain("adj_01");
    expect(mail.text).toContain("대시보드");
    expect(mail.text).not.toContain("포트원");
  });

  // 웹훅은 같은 이벤트를 다시 보낸다. 알림이 두 번 가면 운영자가 두 번 환불한다.
  it("이미 처리한 거절이면 아무것도 만들지 않고 false 다", async () => {
    const d = deps({ markRejected: vi.fn(async () => null) });
    expect(await handleRefundRejected("txn_01abc", "adj_01", d)).toBe(false);
    expect(d.getUser).not.toHaveBeenCalled();
    expect(d.insertTicket).not.toHaveBeenCalled();
    await runDeferred();
    expect(d.mailer!.send).not.toHaveBeenCalled();
  });

  it("같은 웹훅이 두 번 와도 티켓과 메일은 하나다", async () => {
    const markRejected = vi
      .fn<RefundRejectedDeps["markRejected"]>()
      .mockResolvedValueOnce(rejected)
      .mockResolvedValueOnce(null);
    const d = deps({ markRejected });
    expect(await handleRefundRejected("txn_01abc", "adj_01", d)).toBe(true);
    expect(await handleRefundRejected("txn_01abc", "adj_01", d)).toBe(false);
    await runDeferred();
    expect(d.insertTicket).toHaveBeenCalledTimes(1);
    expect(d.mailer!.send).toHaveBeenCalledTimes(1);
  });

  it("markRejected 가 던지면 그대로 올린다 — 웹훅이 500 으로 답해 Paddle 이 다시 보낸다", async () => {
    const d = deps({
      markRejected: vi.fn(async () => {
        throw new Error("db down");
      }),
    });
    await expect(handleRefundRejected("txn_01abc", "adj_01", d)).rejects.toThrow("db down");
    expect(d.insertTicket).not.toHaveBeenCalled();
  });

  // 시각은 이미 찍혔다. 여기서 던지면 재시도가 와도 0행이라 알릴 기회가 사라진다.
  it("티켓 저장이 던져도 메일은 간다", async () => {
    const d = deps({
      insertTicket: vi.fn(async () => {
        throw new Error("db down");
      }),
    });
    expect(await handleRefundRejected("txn_01abc", "adj_01", d)).toBe(true);
    await runDeferred();
    expect(d.mailer!.send).toHaveBeenCalledTimes(1);
    expect(sentMail(d).text).toContain("문의 #-");
    expect(errorSpy).toHaveBeenCalled();
  });

  it("사용자 조회가 실패해도 티켓과 메일은 간다 — 이름·이메일 없이", async () => {
    for (const getUser of [
      vi.fn(async () => null),
      vi.fn(async () => {
        throw new Error("db down");
      }),
    ]) {
      const d = deps({ getUser });
      expect(await handleRefundRejected("txn_01abc", "adj_01", d)).toBe(true);
      expect(d.insertTicket).toHaveBeenCalledWith(expect.objectContaining({ replyEmail: null }));
      await runDeferred();
      expect(sentMail(d).text).toContain("이메일: (없음)");
    }
  });

  it("메일러가 없으면 티켓만 남기고 true", async () => {
    const d = deps({ mailer: null });
    expect(await handleRefundRejected("txn_01abc", "adj_01", d)).toBe(true);
    expect(d.insertTicket).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalled();
  });

  it("알림 메일이 실패해도 던지지 않는다", async () => {
    const d = deps({
      mailer: {
        send: vi.fn(async () => {
          throw new Error("smtp");
        }),
      },
    });
    expect(await handleRefundRejected("txn_01abc", "adj_01", d)).toBe(true);
    await expect(runDeferred()).resolves.toBeDefined();
    expect(errorSpy).toHaveBeenCalled();
  });

  it("통화를 모르는 행은 금액 라벨 없이 알린다 — 단위 없는 숫자를 적지 않는다", async () => {
    const d = deps({ markRejected: vi.fn(async () => ({ ...rejected, currency: null })) });
    await handleRefundRejected("txn_01abc", "adj_01", d);
    expect(d.insertTicket).toHaveBeenCalledWith(expect.objectContaining({ targetLabel: null }));
    await runDeferred();
    expect(sentMail(d).text).not.toContain("환불액:");
  });
});
