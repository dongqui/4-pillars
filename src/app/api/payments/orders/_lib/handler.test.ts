import { describe, it, expect, vi } from "vitest";
import { handleCreateOrder, type CreateOrderDeps } from "./handler";

function deps(over: Partial<CreateOrderDeps> = {}): CreateOrderDeps {
  return {
    userId: "7",
    getStoreId: () => "store-1",
    getChannel: () => ({ channelKey: "ch-kcp", payMethod: "CARD" }),
    getAppOrigin: () => "https://saju.example",
    newPaymentId: () => "sajuabc",
    getBuyer: async () => ({ displayName: "김동진", email: "buyer@example.com" }),
    createPending: vi.fn(async () => {}),
    paddle: { clientToken: "token-1", environment: "sandbox" },
    createPaddleTransaction: vi.fn(async () => ({ id: "txn_01abc" })),
    locale: "ko",
    ...over,
  };
}

const body = { packageId: "t5", currency: "KRW", method: "card" };

describe("handleCreateOrder — 원화(포트원)", () => {
  it("금액과 장수를 서버 가격표에서 박는다 — 요청에는 그 필드가 아예 없다", async () => {
    const createPending = vi.fn(async () => {});
    const r = await handleCreateOrder(body, deps({ createPending }));

    expect(r.status).toBe(200);
    expect(createPending).toHaveBeenCalledWith({
      userId: "7",
      paymentId: "sajuabc",
      product: "t5",
      amount: 5000,
      tickets: 6,
      currency: "KRW",
      provider: "portone",
    });
  });

  it("응답 금액은 pending 행에 박은 금액과 같다 — 갈라지면 확정에서 금액 불일치가 난다", async () => {
    const r = await handleCreateOrder(body, deps());
    expect(r.body).toMatchObject({
      provider: "portone",
      storeId: "store-1",
      channelKey: "ch-kcp",
      paymentId: "sajuabc",
      payMethod: "CARD",
      orderName: "이용권 6장",
      totalAmount: 5000,
      currency: "CURRENCY_KRW",
    });
  });

  it("주문명은 화면 언어와 무관하게 한국어다 — KCP 결제창과 카드 명세서가 한국어다", async () => {
    const r = await handleCreateOrder(body, deps({ locale: "en" }));
    expect(r.body).toMatchObject({ orderName: "이용권 6장" });
  });

  it("주문명은 100바이트를 넘지 않는다 — NHN KCP 의 orderName 상한이다 (한글은 3바이트)", async () => {
    for (const packageId of ["t1", "t5", "t10"]) {
      const r = await handleCreateOrder({ ...body, packageId }, deps());
      const name = (r.body as { orderName: string }).orderName;
      expect(name).toMatch(/^이용권 \d+장$/);
      expect(Buffer.byteLength(name, "utf8")).toBeLessThanOrEqual(100);
    }
  });

  it("Paddle 거래를 만들지 않는다", async () => {
    const createPaddleTransaction = vi.fn(async () => ({ id: "txn_01abc" }));
    await handleCreateOrder(body, deps({ createPaddleTransaction }));
    expect(createPaddleTransaction).not.toHaveBeenCalled();
  });

  it("Paddle 이 미설정이어도 원화 결제는 열린다", async () => {
    const r = await handleCreateOrder(body, deps({ paddle: null }));
    expect(r.status).toBe(200);
  });

  it("paymentId 는 pending 행의 paymentId 와 같은 값이다 — 확정 때 이 값으로 대조한다", async () => {
    let pending: { paymentId: string } | null = null;
    const r = await handleCreateOrder(
      body,
      deps({
        createPending: async (i) => {
          pending = i;
        },
      }),
    );
    expect((r.body as { paymentId: string }).paymentId).toBe(pending!.paymentId);
  });

  it("구매자는 이름과 이메일만 싣는다 — 휴대폰은 받은 적이 없어 보내지 않는다", async () => {
    const r = await handleCreateOrder(body, deps());
    expect(r.body).toMatchObject({
      customer: { fullName: "김동진", email: "buyer@example.com" },
    });
    expect((r.body as { customer: object }).customer).not.toHaveProperty("phoneNumber");
  });

  it("표시 이름이 없어도 빈 이름을 내보내지 않는다 — 소셜 제공자가 이름을 안 줄 수 있다", async () => {
    for (const displayName of [null, "", "   "]) {
      const r = await handleCreateOrder(
        body,
        deps({ getBuyer: async () => ({ displayName, email: "buyer@example.com" }) }),
      );
      expect(r.body).toMatchObject({ customer: { fullName: "회원" } });
    }
  });

  it("이메일이 없으면 409 — 이름과 달리 대체값을 지어내지 않는다, pending 행도 만들지 않는다", async () => {
    for (const buyer of [
      null,
      { displayName: "김동진", email: null },
      { displayName: "김동진", email: "  " },
    ]) {
      const createPending = vi.fn(async () => {});
      const r = await handleCreateOrder(body, deps({ getBuyer: async () => buyer, createPending }));
      expect(r.status).toBe(409);
      expect(r.body).toEqual({ error: "emailMissing" });
      expect(createPending).not.toHaveBeenCalled();
    }
  });

  it("결제수단이 빠지면 400 — 원화는 어느 수단으로 열지 정해야 한다", async () => {
    const createPending = vi.fn(async () => {});
    const r = await handleCreateOrder({ packageId: "t5", currency: "KRW" }, deps({ createPending }));
    expect(r.status).toBe(400);
    expect(createPending).not.toHaveBeenCalled();
  });

  it("결제 설정이 없으면 503 — 장애가 아니라 미설정이다, pending 행도 만들지 않는다", async () => {
    for (const over of [
      { getStoreId: () => null },
      { getChannel: () => null },
      { getAppOrigin: () => null },
    ] as Partial<CreateOrderDeps>[]) {
      const createPending = vi.fn(async () => {});
      const r = await handleCreateOrder(body, deps({ ...over, createPending }));
      expect(r.status).toBe(503);
      expect(createPending).not.toHaveBeenCalled();
    }
  });

  it("모바일 착지 주소는 쿼리 없이 나간다 — 포트원이 paymentId/code 를 붙이고, 복귀 경로는 쿠키다", async () => {
    const r = await handleCreateOrder(body, deps());
    expect(r.body).toMatchObject({ redirectUrl: "https://saju.example/api/payments/return" });
  });

  it("간편결제는 채널이 준 조합을 그대로 싣는다 — 쪼개면 어긋난 조합이 나간다", async () => {
    const r = await handleCreateOrder(
      { packageId: "t10", currency: "KRW", method: "toss" },
      deps({
        getChannel: () => ({
          channelKey: "ch-kcp",
          payMethod: "EASY_PAY",
          easyPayProvider: "TOSSPAY",
        }),
      }),
    );
    expect(r.body).toMatchObject({
      channelKey: "ch-kcp",
      payMethod: "EASY_PAY",
      easyPayProvider: "TOSSPAY",
      orderName: "이용권 13장",
      totalAmount: 10000,
    });
  });
});

describe("handleCreateOrder — 엔·달러(Paddle)", () => {
  const jpy = { packageId: "t5", currency: "JPY" };

  it("가격표의 금액으로 Paddle 거래를 만들고, 그 거래 ID 를 주문 ID 로 박는다", async () => {
    const createPending = vi.fn(async () => {});
    const createPaddleTransaction = vi.fn(async () => ({ id: "txn_01abc" }));
    const r = await handleCreateOrder(
      jpy,
      deps({ locale: "ja", createPending, createPaddleTransaction }),
    );

    expect(r.status).toBe(200);
    expect(createPaddleTransaction).toHaveBeenCalledTimes(1);
    expect(createPaddleTransaction).toHaveBeenCalledWith({
      amount: 700,
      currency: "JPY",
      name: "チケット6枚",
      userId: "7",
    });
    expect(createPending).toHaveBeenCalledWith({
      userId: "7",
      paymentId: "txn_01abc",
      product: "t5",
      amount: 700,
      tickets: 6,
      currency: "JPY",
      provider: "paddle",
    });
  });

  it("응답은 결제창을 여는 값뿐이다 — 금액은 Paddle 거래에 이미 박혀 있다", async () => {
    const r = await handleCreateOrder(jpy, deps({ locale: "ja" }));
    expect(r.body).toEqual({
      provider: "paddle",
      paymentId: "txn_01abc",
      clientToken: "token-1",
      environment: "sandbox",
    });
  });

  it("청구 통화는 쿠키의 언어가 아니라 요청이 실은 통화다 — 화면이 보여 준 값이 청구된다", async () => {
    // 탭 두 개가 다른 언어일 때: 이 탭은 달러를 보여 줬는데 쿠키의 언어는 ko 다.
    const createPending = vi.fn(async () => {});
    const createPaddleTransaction = vi.fn(async () => ({ id: "txn_01abc" }));
    const r = await handleCreateOrder(
      { packageId: "t5", currency: "USD" },
      deps({ locale: "ko", createPending, createPaddleTransaction }),
    );

    expect(r.body).toMatchObject({ provider: "paddle" });
    expect(createPaddleTransaction).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 450, currency: "USD" }),
    );
    expect(createPending).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 450, currency: "USD", provider: "paddle" }),
    );
  });

  it("상품명은 화면 언어의 사전에서 온다", async () => {
    const createPaddleTransaction = vi.fn(async () => ({ id: "txn_01abc" }));
    await handleCreateOrder(
      { packageId: "t10", currency: "USD" },
      deps({ locale: "en", createPaddleTransaction }),
    );
    expect(createPaddleTransaction).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 850, name: "13 tickets" }),
    );
  });

  it("결제수단을 묻지 않는다 — 수단은 Paddle 결제창이 고른다", async () => {
    const r = await handleCreateOrder(jpy, deps({ getChannel: () => null }));
    expect(r.status).toBe(200);
  });

  it("포트원 설정이 하나도 없어도 열린다", async () => {
    const r = await handleCreateOrder(
      jpy,
      deps({ getStoreId: () => null, getChannel: () => null, getAppOrigin: () => null }),
    );
    expect(r.status).toBe(200);
  });

  it("이메일이 없어도 열린다 — Paddle 결제창이 이메일을 직접 받는다", async () => {
    const getBuyer = vi.fn(async () => ({ displayName: "김동진", email: null }));
    const r = await handleCreateOrder(jpy, deps({ getBuyer }));
    expect(r.status).toBe(200);
  });

  it("Paddle 이 미설정이면 503 — 거래도 행도 만들지 않는다", async () => {
    const createPending = vi.fn(async () => {});
    const createPaddleTransaction = vi.fn(async () => ({ id: "txn_01abc" }));
    const r = await handleCreateOrder(
      jpy,
      deps({ paddle: null, createPending, createPaddleTransaction }),
    );
    expect(r.status).toBe(503);
    expect(r.body).toEqual({ error: "paymentPreparing" });
    expect(createPaddleTransaction).not.toHaveBeenCalled();
    expect(createPending).not.toHaveBeenCalled();
  });

  it("거래 생성이 실패하면 행을 만들지 않고 예외를 올린다", async () => {
    const createPending = vi.fn(async () => {});
    const d = deps({
      createPending,
      createPaddleTransaction: vi.fn(async () => {
        throw new Error("paddle down");
      }),
    });
    await expect(handleCreateOrder(jpy, d)).rejects.toThrow("paddle down");
    expect(createPending).not.toHaveBeenCalled();
  });

  it("행 삽입이 실패하면 거래 ID 가 브라우저로 나가지 않는다 — 대조할 주문 없이 결제되면 안 된다", async () => {
    const d = deps({
      createPending: vi.fn(async () => {
        throw new Error("db down");
      }),
    });
    await expect(handleCreateOrder(jpy, d)).rejects.toThrow("db down");
  });

  it("복귀 경로는 포트원과 같이 next 로 나간다", async () => {
    const r = await handleCreateOrder({ ...jpy, next: "/report?profile=3" }, deps({ locale: "ja" }));
    expect(r.next).toBe("/ja/report?profile=3");
  });
});

describe("handleCreateOrder — 공통", () => {
  it("로그인하지 않았으면 401", async () => {
    for (const b of [body, { packageId: "t5", currency: "USD" }]) {
      const r = await handleCreateOrder(b, deps({ userId: null }));
      expect(r.status).toBe(401);
    }
  });

  it("요청 모양이 어긋나면 400", async () => {
    const d = deps();
    for (const bad of [
      null,
      {},
      { packageId: "t5" },
      { packageId: "t99", currency: "KRW", method: "card" },
      { packageId: "t5", currency: "KRW", method: "paypal" },
      { packageId: "t5", currency: "EUR" },
      { packageId: "t5", currency: "usd" },
    ]) {
      expect((await handleCreateOrder(bad, d)).status).toBe(400);
    }
  });

  // 배포 전에 열어 둔 탭은 통화를 보내지 않는다. 그 화면은 어느 언어든 원화와 결제수단 목록을 보여 주고 있었다.
  it("통화 없이 결제수단만 온 요청은 원화로 받는다 — 옛 화면이 보여 준 값이다", async () => {
    const createPending = vi.fn(async () => {});
    const createPaddleTransaction = vi.fn(async () => ({ id: "txn_01abc" }));
    for (const locale of ["ko", "ja", "en"] as const) {
      const r = await handleCreateOrder(
        { packageId: "t5", method: "card" },
        deps({ locale, createPending, createPaddleTransaction }),
      );
      expect(r.status).toBe(200);
      expect(r.body).toMatchObject({ provider: "portone", totalAmount: 5000, currency: "CURRENCY_KRW" });
    }
    expect(createPaddleTransaction).not.toHaveBeenCalled();
    expect(createPending).toHaveBeenCalledWith(expect.objectContaining({ currency: "KRW", amount: 5000 }));
  });

  it("통화도 결제수단도 없으면 400 — 무엇을 보여 줬는지 알 수 없다", async () => {
    const createPending = vi.fn(async () => {});
    const r = await handleCreateOrder({ packageId: "t5" }, deps({ createPending }));
    expect(r.status).toBe(400);
    expect(createPending).not.toHaveBeenCalled();
  });

  it("금액을 실어 보내도 무시한다 — 가격은 서버 표에서만 온다", async () => {
    const createPaddleTransaction = vi.fn(async () => ({ id: "txn_01abc" }));
    await handleCreateOrder(
      { packageId: "t5", currency: "USD", amount: 1, totalAmount: 1 },
      deps({ createPaddleTransaction }),
    );
    expect(createPaddleTransaction).toHaveBeenCalledWith(expect.objectContaining({ amount: 450 }));
  });

  it("검증에 걸리면 거래도 pending 행도 만들지 않는다", async () => {
    const createPending = vi.fn(async () => {});
    const createPaddleTransaction = vi.fn(async () => ({ id: "txn_01abc" }));
    const d = deps({ createPending, createPaddleTransaction });
    await handleCreateOrder({ packageId: "t99", currency: "KRW", method: "card" }, d);
    await handleCreateOrder({ packageId: "t5", currency: "EUR" }, d);
    await handleCreateOrder(body, { ...d, userId: null });
    await handleCreateOrder({ packageId: "t5", currency: "JPY" }, { ...d, userId: null });
    expect(createPending).not.toHaveBeenCalled();
    expect(createPaddleTransaction).not.toHaveBeenCalled();
  });

  it("복귀 경로는 착지 주소가 아니라 next 로 따로 나간다 — 라우트가 쿠키로 심는다", async () => {
    const r = await handleCreateOrder({ ...body, next: "/report?profile=3" }, deps());
    expect(r.next).toBe("/ko/report?profile=3");
    expect(JSON.stringify(r.body)).not.toContain("profile=3");
  });

  it("외부 URL 을 next 로 보내면 홈으로 접는다 — 오픈 리다이렉트를 막는다", async () => {
    const r = await handleCreateOrder({ ...body, next: "https://evil.example" }, deps());
    expect(r.next).toBe("/ko/home");
  });
});
