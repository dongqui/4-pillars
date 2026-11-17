import { describe, it, expect, vi } from "vitest";
import { handlePaddleWebhook, type PaddleWebhookDeps } from "./handler";

const event = (event_type: string, data: Record<string, unknown>) =>
  JSON.stringify({
    event_id: "evt_01",
    event_type,
    occurred_at: "2026-11-17T00:00:00.000Z",
    notification_id: "ntf_01",
    data,
  });

const completed = event("transaction.completed", {
  id: "txn_01abc",
  status: "completed",
  currency_code: "JPY",
  // 본문의 금액은 읽지 않는다 — 일부러 주문과 다른 값을 실어 둔다.
  details: { totals: { total: "1" } },
});

const rejected = event("adjustment.updated", {
  id: "adj_01",
  action: "refund",
  status: "rejected",
  transaction_id: "txn_01abc",
});

const SIG = "ts=1700000000;h1=abc";

function deps(over: Partial<PaddleWebhookDeps> = {}): PaddleWebhookDeps {
  return {
    verify: vi.fn(() => true),
    confirm: vi.fn(async () => ({ ok: true as const, kind: "confirmed" as const })),
    refundRejected: vi.fn(async () => true),
    ...over,
  };
}

describe("handlePaddleWebhook — 서명과 본문", () => {
  it("검증에는 원문과 서명 헤더를 그대로 넘긴다", async () => {
    const d = deps();
    await handlePaddleWebhook(completed, SIG, d);
    expect(d.verify).toHaveBeenCalledWith(completed, SIG);
  });

  it("서명이 틀리면 400 이고 아무것도 하지 않는다 — 위조된 결제 완료를 막는 유일한 문", async () => {
    const d = deps({ verify: vi.fn(() => false) });
    const r = await handlePaddleWebhook(completed, SIG, d);
    expect(r).toEqual({ status: 400, body: { ok: false, reason: "invalid_signature" } });
    expect(d.confirm).not.toHaveBeenCalled();
    expect(d.refundRejected).not.toHaveBeenCalled();
  });

  it("서명 헤더가 없어도 400", async () => {
    const d = deps({ verify: vi.fn((_b: string, sig: string | null) => sig !== null) });
    expect((await handlePaddleWebhook(completed, null, d)).status).toBe(400);
    expect(d.confirm).not.toHaveBeenCalled();
  });

  it("서명이 틀리면 본문이 깨져 있어도 invalid_signature 다 — 검증이 파싱보다 먼저다", async () => {
    const d = deps({ verify: vi.fn(() => false) });
    const r = await handlePaddleWebhook("{not json", SIG, d);
    expect(r.body.reason).toBe("invalid_signature");
  });

  it("서명은 맞는데 JSON 이 아니면 400 invalid_body", async () => {
    const r = await handlePaddleWebhook("{not json", SIG, deps());
    expect(r).toEqual({ status: 400, body: { ok: false, reason: "invalid_body" } });
  });

  it("event_type 이 없는 본문은 400", async () => {
    const r = await handlePaddleWebhook(JSON.stringify({ data: { id: "txn_01abc" } }), SIG, deps());
    expect(r.status).toBe(400);
  });
});

describe("handlePaddleWebhook — 결제 확정", () => {
  it.each(["transaction.paid", "transaction.completed"])(
    "%s 는 거래 ID 로 확정을 부르고 200",
    async (type) => {
      const d = deps();
      const r = await handlePaddleWebhook(event(type, { id: "txn_01abc" }), SIG, d);
      expect(r).toEqual({ status: 200, body: { ok: true } });
      expect(d.confirm).toHaveBeenCalledWith("txn_01abc");
      expect(d.refundRejected).not.toHaveBeenCalled();
    },
  );

  it("확정에는 거래 ID 만 넘긴다 — 금액·통화는 본문이 아니라 Paddle 조회에서 읽는다", async () => {
    const d = deps();
    await handlePaddleWebhook(completed, SIG, d);
    expect(d.confirm).toHaveBeenCalledTimes(1);
    expect(vi.mocked(d.confirm).mock.calls[0]).toEqual(["txn_01abc"]);
  });

  it("이미 확정된 결제(already)도 200 — paid 와 completed 가 연달아 온다", async () => {
    const d = deps({ confirm: vi.fn(async () => ({ ok: true as const, kind: "already" as const })) });
    expect(await handlePaddleWebhook(completed, SIG, d)).toEqual({
      status: 200,
      body: { ok: true },
    });
  });

  it.each(["not_paid", "not_found", "amount_mismatch", "currency_mismatch"] as const)(
    "확정이 %s 면 200 으로 닫는다 — 다시 보내도 결과가 같다",
    async (kind) => {
      const d = deps({ confirm: vi.fn(async () => ({ ok: false as const, kind })) });
      expect(await handlePaddleWebhook(completed, SIG, d)).toEqual({
        status: 200,
        body: { ok: false, reason: kind },
      });
    },
  );

  it("확정이 던지면 500 — Paddle 이 다시 보내 주기를 바란다", async () => {
    const d = deps({
      confirm: vi.fn(async () => {
        throw new Error("db down");
      }),
    });
    expect(await handlePaddleWebhook(completed, SIG, d)).toEqual({
      status: 500,
      body: { ok: false, reason: "confirm_error" },
    });
  });

  it("거래 ID 가 없는 거래 이벤트는 400", async () => {
    const d = deps();
    const r = await handlePaddleWebhook(event("transaction.completed", {}), SIG, d);
    expect(r.status).toBe(400);
    expect(d.confirm).not.toHaveBeenCalled();
  });
});

describe("handlePaddleWebhook — 환불 거절", () => {
  it.each(["adjustment.updated", "adjustment.created"])(
    "%s 가 거절된 환불이면 거래 ID 와 조정 ID 를 넘긴다",
    async (type) => {
      const d = deps();
      const body = event(type, {
        id: "adj_01",
        action: "refund",
        status: "rejected",
        transaction_id: "txn_01abc",
      });
      expect(await handlePaddleWebhook(body, SIG, d)).toEqual({ status: 200, body: { ok: true } });
      expect(d.refundRejected).toHaveBeenCalledWith("txn_01abc", "adj_01");
      expect(d.confirm).not.toHaveBeenCalled();
    },
  );

  it.each(["pending_approval", "approved", "reversed"])(
    "환불이 %s 면 아무것도 하지 않는다 — 접수와 승인은 우리 쪽에서 이미 끝난 일이다",
    async (status) => {
      const d = deps();
      const body = event("adjustment.updated", {
        id: "adj_01",
        action: "refund",
        status,
        transaction_id: "txn_01abc",
      });
      expect((await handlePaddleWebhook(body, SIG, d)).status).toBe(200);
      expect(d.refundRejected).not.toHaveBeenCalled();
    },
  );

  it("환불이 아닌 조정(차지백 등)은 거절이어도 건드리지 않는다", async () => {
    const d = deps();
    const body = event("adjustment.updated", {
      id: "adj_01",
      action: "chargeback",
      status: "rejected",
      transaction_id: "txn_01abc",
    });
    expect((await handlePaddleWebhook(body, SIG, d)).status).toBe(200);
    expect(d.refundRejected).not.toHaveBeenCalled();
  });

  it("이미 처리한 거절이 다시 와도 200 — 처리 여부는 refundRejected 가 가른다", async () => {
    const d = deps({ refundRejected: vi.fn(async () => false) });
    expect(await handlePaddleWebhook(rejected, SIG, d)).toEqual({ status: 200, body: { ok: true } });
  });

  it("거절 처리가 던지면 500 — 운영자에게 알리지 못했으니 다시 받아야 한다", async () => {
    const d = deps({
      refundRejected: vi.fn(async () => {
        throw new Error("db down");
      }),
    });
    expect(await handlePaddleWebhook(rejected, SIG, d)).toEqual({
      status: 500,
      body: { ok: false, reason: "refund_rejected_error" },
    });
  });

  it("거래 ID 가 없는 거절은 400", async () => {
    const d = deps();
    const body = event("adjustment.updated", { id: "adj_01", action: "refund", status: "rejected" });
    expect((await handlePaddleWebhook(body, SIG, d)).status).toBe(400);
    expect(d.refundRejected).not.toHaveBeenCalled();
  });
});

describe("handlePaddleWebhook — 그 밖의 이벤트", () => {
  it.each(["transaction.created", "transaction.updated", "customer.created", "address.updated"])(
    "%s 는 조용히 200 으로 받는다",
    async (type) => {
      const d = deps();
      expect(await handlePaddleWebhook(event(type, { id: "x_01" }), SIG, d)).toEqual({
        status: 200,
        body: { ok: true },
      });
      expect(d.confirm).not.toHaveBeenCalled();
      expect(d.refundRejected).not.toHaveBeenCalled();
    },
  );
});
