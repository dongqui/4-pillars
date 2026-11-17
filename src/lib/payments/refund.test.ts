import { describe, it, expect } from "vitest";
import { isRefundable, refundAmount, refundWindowStart, type RefundablePurchase } from "./refund";

const NOW = new Date("2026-10-02T09:00:00.000Z");
const DAY = 24 * 60 * 60 * 1000;

describe("refundAmount — 원화", () => {
  it("쓴 장수를 장당 1,000원으로 뺀다 — 6장 5,000원에서 2장 쓰면 3,000원", () => {
    expect(refundAmount({ amount: 5000, currency: "KRW", tickets: 6, remaining: 4 })).toBe(3000);
  });

  it("한 장도 안 썼으면 전액", () => {
    expect(refundAmount({ amount: 5000, currency: "KRW", tickets: 6, remaining: 6 })).toBe(5000);
  });

  // 묶음 할인·보너스는 "다 쓰는 조건" 이다 — 쓴 만큼 정가로 치면 환불액이 0 이 될 수 있다.
  it("정가로 친 사용액이 결제액을 넘으면 0 — 13장 10,000원에서 10장 사용", () => {
    expect(refundAmount({ amount: 10000, currency: "KRW", tickets: 13, remaining: 3 })).toBe(0);
  });

  it("remaining 이 NULL(백필 전)이면 0 으로 본다", () => {
    expect(refundAmount({ amount: 1000, currency: "KRW", tickets: 1, remaining: null })).toBe(0);
  });

  it("tickets 가 NULL(옛 행)이면 0 으로 본다 — 음수 사용량이 생기면 안 된다", () => {
    expect(refundAmount({ amount: 1000, currency: "KRW", tickets: null, remaining: null })).toBe(0);
  });
});

describe("refundAmount — 통화별 정가", () => {
  it("엔화는 장당 150엔으로 뺀다 — 6장 700엔에서 2장 쓰면 400엔", () => {
    expect(refundAmount({ amount: 700, currency: "JPY", tickets: 6, remaining: 4 })).toBe(400);
  });

  it("달러는 장당 100센트로 뺀다 — 13장 $8.50 에서 3장 쓰면 $5.50", () => {
    expect(refundAmount({ amount: 850, currency: "USD", tickets: 13, remaining: 10 })).toBe(550);
  });

  it("달러 묶음도 정가로 친 사용액이 결제액을 넘으면 0 — 13장 $8.50 에서 9장 사용", () => {
    expect(refundAmount({ amount: 850, currency: "USD", tickets: 13, remaining: 4 })).toBe(0);
  });

  it("한 장도 안 썼으면 어느 통화든 전액", () => {
    expect(refundAmount({ amount: 700, currency: "JPY", tickets: 6, remaining: 6 })).toBe(700);
    expect(refundAmount({ amount: 450, currency: "USD", tickets: 6, remaining: 6 })).toBe(450);
  });

  it("원화 정가를 엔화 결제에 쓰지 않는다 — 700엔에서 1,000을 빼면 0 이 된다", () => {
    expect(refundAmount({ amount: 700, currency: "JPY", tickets: 6, remaining: 5 })).toBe(550);
  });

  it("통화를 모르면 0 — 정가를 어림하지 않는다", () => {
    expect(refundAmount({ amount: 5000, currency: null, tickets: 6, remaining: 6 })).toBe(0);
  });
});

describe("refundWindowStart", () => {
  it("지금에서 7일 전", () => {
    expect(refundWindowStart(NOW).getTime()).toBe(NOW.getTime() - 7 * DAY);
  });
});

describe("isRefundable", () => {
  const base: RefundablePurchase = {
    status: "paid",
    amount: 5000,
    currency: "KRW",
    provider: "portone",
    tickets: 6,
    remaining: 4,
    paidAt: new Date(NOW.getTime() - DAY),
  };

  it("paid · 7일 이내 · 남은 장수 있음 · 환불액 > 0 이면 true", () => {
    expect(isRefundable(base, NOW)).toBe(true);
  });

  it("Paddle 로 받은 엔화 결제도 같은 규칙이다", () => {
    expect(
      isRefundable({ ...base, amount: 700, currency: "JPY", provider: "paddle" }, NOW),
    ).toBe(true);
  });

  it("정확히 7일 전은 아직 가능하다 — 경계는 포함", () => {
    expect(isRefundable({ ...base, paidAt: new Date(NOW.getTime() - 7 * DAY) }, NOW)).toBe(true);
  });

  it("7일에서 1ms 지나면 불가", () => {
    expect(isRefundable({ ...base, paidAt: new Date(NOW.getTime() - 7 * DAY - 1) }, NOW)).toBe(false);
  });

  it("이미 환불된 행은 불가", () => {
    expect(isRefundable({ ...base, status: "refunded" }, NOW)).toBe(false);
  });

  it("남은 장수가 0 이면 불가", () => {
    expect(isRefundable({ ...base, remaining: 0 }, NOW)).toBe(false);
  });

  it("남은 장수는 있어도 환불액이 0 이면 불가", () => {
    expect(isRefundable({ ...base, amount: 10000, tickets: 13, remaining: 3 }, NOW)).toBe(false);
  });

  it("remaining NULL(백필 전)·paid_at NULL 은 불가", () => {
    expect(isRefundable({ ...base, remaining: null }, NOW)).toBe(false);
    expect(isRefundable({ ...base, paidAt: null }, NOW)).toBe(false);
  });

  it("돈을 돌려줄 제공자를 모르는 행(옛 tosspayments)은 불가 — 이용권만 깎고 돈은 못 돌려준다", () => {
    expect(isRefundable({ ...base, provider: null }, NOW)).toBe(false);
  });

  it("통화를 모르는 행은 불가", () => {
    expect(isRefundable({ ...base, currency: null }, NOW)).toBe(false);
  });
});
