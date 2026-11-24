import { describe, it, expect, vi } from "vitest";
import { confirmPayment, type ConfirmDeps } from "./confirm";
import type { PaymentLookup } from "./lookup";
import type { PendingOrder } from "./store";

const order: PendingOrder = {
  paymentId: "sajuabc",
  userId: "7",
  amount: 5000,
  currency: "KRW",
  provider: "portone",
  status: "pending",
};

const paid: PaymentLookup = {
  state: "paid",
  currency: "KRW",
  total: 5000,
  transactionId: "tx-1",
};

/** Paddle 로 받은 엔화 주문. 주문 ID 가 곧 Paddle 거래 ID 다. */
const jpyOrder: PendingOrder = {
  paymentId: "txn_01abc",
  userId: "7",
  amount: 700,
  currency: "JPY",
  provider: "paddle",
  status: "pending",
};

const jpyPaid: PaymentLookup = {
  state: "paid",
  currency: "JPY",
  total: 700,
  transactionId: "txn_01abc",
};

function deps(over: Partial<ConfirmDeps> = {}): ConfirmDeps {
  return {
    findOrder: vi.fn(async () => order),
    lookupPayment: vi.fn(async () => paid),
    markPaid: vi.fn(async () => true),
    markFailed: vi.fn(async () => true),
    reportMismatch: vi.fn(async () => {}),
    ...over,
  };
}

describe("confirmPayment", () => {
  it("주문이 없으면 not_found — 제공자를 부르지 않는다", async () => {
    const d = deps({ findOrder: vi.fn(async () => null) });
    expect(await confirmPayment("sajunone", d)).toEqual({ ok: false, kind: "not_found" });
    expect(d.lookupPayment).not.toHaveBeenCalled();
  });

  it("이미 paid 인 주문은 제공자를 다시 부르지 않고 already", async () => {
    const d = deps({ findOrder: vi.fn(async () => ({ ...order, status: "paid" as const })) });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: true, kind: "already" });
    expect(d.lookupPayment).not.toHaveBeenCalled();
  });

  it("정상 결제는 confirmed + transactionId 를 넘긴다", async () => {
    const d = deps();
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: true, kind: "confirmed" });
    expect(d.markPaid).toHaveBeenCalledWith({ paymentId: "sajuabc", transactionId: "tx-1" });
  });

  it("조회는 주문 행의 제공자로 간다 — 주문 ID 와 제공자를 같이 넘긴다", async () => {
    const d = deps();
    await confirmPayment("sajuabc", d);
    expect(d.lookupPayment).toHaveBeenCalledWith({ paymentId: "sajuabc", provider: "portone" });
  });

  it("markPaid 가 false 면 다시 읽어 확인한다 — 그 사이 다른 경로가 먼저 확정했으면 already", async () => {
    const findOrder = vi
      .fn<ConfirmDeps["findOrder"]>()
      .mockResolvedValueOnce(order)
      .mockResolvedValueOnce({ ...order, status: "paid" });
    const d = deps({ findOrder, markPaid: vi.fn(async () => false) });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: true, kind: "already" });
    expect(d.markFailed).not.toHaveBeenCalled();
  });

  it("markPaid 가 false 이고 다시 읽은 행이 failed/refunded 면 already 가 아니라 not_paid", async () => {
    for (const status of ["failed", "refunded"] as const) {
      const findOrder = vi
        .fn<ConfirmDeps["findOrder"]>()
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce({ ...order, status });
      const d = deps({ findOrder, markPaid: vi.fn(async () => false) });
      expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "not_paid" });
    }
  });

  it("markPaid 가 false 이고 다시 읽었더니 행이 사라졌으면 not_paid", async () => {
    const findOrder = vi
      .fn<ConfirmDeps["findOrder"]>()
      .mockResolvedValueOnce(order)
      .mockResolvedValueOnce(null);
    const d = deps({ findOrder, markPaid: vi.fn(async () => false) });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "not_paid" });
  });

  it("죽은 결제(dead)는 not_paid 이고 행을 내린다", async () => {
    const d = deps({ lookupPayment: vi.fn(async () => ({ ...paid, state: "dead" as const })) });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "not_paid" });
    expect(d.markFailed).toHaveBeenCalledWith("sajuabc");
    expect(d.markPaid).not.toHaveBeenCalled();
  });

  it("아직 결제 전(waiting)은 not_paid 지만 행을 건드리지 않는다 — 웹훅이 뒤이어 확정할 수 있다", async () => {
    // 합계가 아직 없는 Paddle 초안은 total 이 NaN 이다. 대조까지 가지 않고 물러나야 한다.
    const d = deps({
      lookupPayment: vi.fn(async () => ({ ...paid, state: "waiting" as const, total: NaN })),
    });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "not_paid" });
    expect(d.markFailed).not.toHaveBeenCalled();
    expect(d.markPaid).not.toHaveBeenCalled();
  });

  it("금액이 다르면 amount_mismatch — 확정하지 않고 행을 내린다", async () => {
    const d = deps({ lookupPayment: vi.fn(async () => ({ ...paid, total: 100 })) });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "amount_mismatch" });
    expect(d.markPaid).not.toHaveBeenCalled();
    expect(d.markFailed).toHaveBeenCalledWith("sajuabc");
  });

  it("통화가 다르면 currency_mismatch", async () => {
    const d = deps({ lookupPayment: vi.fn(async () => ({ ...paid, currency: "JPY" })) });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "currency_mismatch" });
    expect(d.markPaid).not.toHaveBeenCalled();
    expect(d.markFailed).toHaveBeenCalledWith("sajuabc");
  });

  it("transactionId 가 없으면 markPaid 에 null 로 넘긴다", async () => {
    const d = deps({ lookupPayment: vi.fn(async () => ({ ...paid, transactionId: null })) });
    await confirmPayment("sajuabc", d);
    expect(d.markPaid).toHaveBeenCalledWith({ paymentId: "sajuabc", transactionId: null });
  });

  it("조회가 던지면 그대로 올린다 — 일시 장애를 미결제로 접지 않는다", async () => {
    const d = deps({
      lookupPayment: vi.fn(async () => {
        throw new Error("network");
      }),
    });
    await expect(confirmPayment("sajuabc", d)).rejects.toThrow("network");
    expect(d.markFailed).not.toHaveBeenCalled();
  });
});

describe("confirmPayment — 원화가 아닌 주문", () => {
  const jpy = (over: Partial<ConfirmDeps> = {}) =>
    deps({
      findOrder: vi.fn(async () => jpyOrder),
      lookupPayment: vi.fn(async () => jpyPaid),
      ...over,
    });

  it("엔화 주문은 엔화 결제로 확정된다 — 대조 기준은 KRW 가 아니라 주문 행의 통화다", async () => {
    const d = jpy();
    expect(await confirmPayment("txn_01abc", d)).toEqual({ ok: true, kind: "confirmed" });
    expect(d.lookupPayment).toHaveBeenCalledWith({ paymentId: "txn_01abc", provider: "paddle" });
    expect(d.markPaid).toHaveBeenCalledWith({
      paymentId: "txn_01abc",
      transactionId: "txn_01abc",
    });
  });

  it("엔화 주문에 달러 결제가 붙으면 currency_mismatch — 숫자가 같아도 다른 돈이다", async () => {
    const d = jpy({ lookupPayment: vi.fn(async () => ({ ...jpyPaid, currency: "USD" })) });
    expect(await confirmPayment("txn_01abc", d)).toEqual({ ok: false, kind: "currency_mismatch" });
    expect(d.markPaid).not.toHaveBeenCalled();
    expect(d.markFailed).toHaveBeenCalledWith("txn_01abc");
  });

  it("엔화 주문에 원화 결제가 붙어도 currency_mismatch", async () => {
    const d = jpy({ lookupPayment: vi.fn(async () => ({ ...jpyPaid, currency: "KRW" })) });
    expect(await confirmPayment("txn_01abc", d)).toEqual({ ok: false, kind: "currency_mismatch" });
  });

  it("1엔이라도 다르면 amount_mismatch", async () => {
    const d = jpy({ lookupPayment: vi.fn(async () => ({ ...jpyPaid, total: 699 })) });
    expect(await confirmPayment("txn_01abc", d)).toEqual({ ok: false, kind: "amount_mismatch" });
    expect(d.markPaid).not.toHaveBeenCalled();
  });

  it("웹훅과 완료 API 가 겹쳐도 진 쪽은 already 다 — 적립은 markPaid 가 true 인 쪽 하나뿐", async () => {
    const findOrder = vi
      .fn<ConfirmDeps["findOrder"]>()
      .mockResolvedValueOnce(jpyOrder)
      .mockResolvedValueOnce({ ...jpyOrder, status: "paid" });
    const d = jpy({ findOrder, markPaid: vi.fn(async () => false) });
    expect(await confirmPayment("txn_01abc", d)).toEqual({ ok: true, kind: "already" });
  });
});

describe("confirmPayment — 조회할 곳이 없는 옛 행", () => {
  it("제공자를 모르는 행은 조회하지 않고 not_paid — 행도 건드리지 않는다", async () => {
    const d = deps({ findOrder: vi.fn(async () => ({ ...order, provider: null })) });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "not_paid" });
    expect(d.lookupPayment).not.toHaveBeenCalled();
    expect(d.markPaid).not.toHaveBeenCalled();
    expect(d.markFailed).not.toHaveBeenCalled();
  });

  it("통화를 모르는 행도 같다 — 무엇과 대조할지 알 수 없다", async () => {
    const d = deps({ findOrder: vi.fn(async () => ({ ...order, currency: null })) });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "not_paid" });
    expect(d.lookupPayment).not.toHaveBeenCalled();
    expect(d.markPaid).not.toHaveBeenCalled();
  });
});

// 돈은 잡혔는데 이용권은 없는 유일한 자리다. 로그에만 남으면 사용자가 문의하기 전까지 아무도 모른다.
describe("confirmPayment — 불일치를 운영자에게 알린다", () => {
  it("금액이 다르면 주문이 기대한 값과 실제 결제 값을 알린다", async () => {
    const d = deps({
      findOrder: vi.fn(async () => jpyOrder),
      lookupPayment: vi.fn(async () => ({ ...jpyPaid, total: 1400 })),
    });
    expect(await confirmPayment("txn_01abc", d)).toEqual({ ok: false, kind: "amount_mismatch" });
    expect(d.reportMismatch).toHaveBeenCalledTimes(1);
    expect(d.reportMismatch).toHaveBeenCalledWith({
      kind: "amount_mismatch",
      paymentId: "txn_01abc",
      userId: "7",
      provider: "paddle",
      expected: { amount: 700, currency: "JPY" },
      actual: { amount: 1400, currency: "JPY" },
    });
  });

  it("통화가 다르면 통화 불일치로 알린다", async () => {
    const d = deps({
      findOrder: vi.fn(async () => jpyOrder),
      lookupPayment: vi.fn(async () => ({ ...jpyPaid, currency: "USD" })),
    });
    await confirmPayment("txn_01abc", d);
    expect(d.reportMismatch).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "currency_mismatch",
        expected: { amount: 700, currency: "JPY" },
        actual: { amount: 700, currency: "USD" },
      }),
    );
  });

  // paid 와 completed 웹훅, 완료 API 가 같은 결제를 연달아 본다. 알림은 행을 처음 내린 한 번뿐이다.
  it("이미 내려간 주문이면 다시 알리지 않는다", async () => {
    const d = deps({
      lookupPayment: vi.fn(async () => ({ ...paid, total: 100 })),
      markFailed: vi.fn(async () => false),
    });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "amount_mismatch" });
    expect(d.reportMismatch).not.toHaveBeenCalled();
  });

  it("알림이 던져도 결과는 그대로다 — 메일 장애가 확정 응답을 500 으로 바꾸지 않는다", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const d = deps({
      lookupPayment: vi.fn(async () => ({ ...paid, total: 100 })),
      reportMismatch: vi.fn(async () => {
        throw new Error("smtp");
      }),
    });
    expect(await confirmPayment("sajuabc", d)).toEqual({ ok: false, kind: "amount_mismatch" });
    expect(d.markFailed).toHaveBeenCalledWith("sajuabc");
    errorSpy.mockRestore();
  });

  it("정상 결제·결제 전·죽은 결제는 알리지 않는다", async () => {
    for (const lookup of [paid, { ...paid, state: "waiting" as const }, { ...paid, state: "dead" as const }]) {
      const d = deps({ lookupPayment: vi.fn(async () => lookup) });
      await confirmPayment("sajuabc", d);
      expect(d.reportMismatch).not.toHaveBeenCalled();
    }
  });
});
