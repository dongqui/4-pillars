import { describe, it, expect } from "vitest";
import {
  PaddleError,
  PaddleNotConfiguredError,
  createTransaction,
  getTransaction,
  lookupPaddle,
  refundTransaction,
} from "./paddle";

const env = {
  PADDLE_ENV: "sandbox",
  PADDLE_API_KEY: "key-1",
  PADDLE_PRODUCT_ID: "pro_1",
} as unknown as NodeJS.ProcessEnv;

const txn = (over: Record<string, unknown> = {}) => ({
  data: {
    id: "txn_01abc",
    status: "completed",
    currency_code: "USD",
    // 실제 응답의 모양이다: 품목 ID(txnitm_…)는 details.line_items 에 있고, 최상위 items 에는 없다.
    details: {
      totals: { total: "450", grand_total: "450", currency_code: "USD" },
      line_items: [{ id: "txnitm_01xyz", price_id: "pri_01", quantity: 1 }],
    },
    items: [{ price: { id: "pri_01" }, quantity: 1 }],
    ...over,
  },
});

interface Call {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
}

/** 준비된 응답을 순서대로 돌려주는 가짜 fetch. 요청을 기록한다. */
function fakeFetch(...responses: { body: unknown; ok?: boolean; status?: number }[]) {
  const calls: Call[] = [];
  const fetchImpl = (async (url: string | URL | Request, opts?: RequestInit) => {
    calls.push({
      url: String(url),
      method: opts?.method ?? "GET",
      headers: (opts?.headers ?? {}) as Record<string, string>,
      body: typeof opts?.body === "string" ? JSON.parse(opts.body) : undefined,
    });
    const r = responses[Math.min(calls.length - 1, responses.length - 1)];
    return { ok: r.ok ?? true, status: r.status ?? 200, json: async () => r.body } as Response;
  }) as typeof fetch;
  return { fetchImpl, calls };
}

describe("createTransaction", () => {
  const input = { amount: 700, currency: "JPY" as const, name: "チケット6枚", userId: "42" };

  it("통화를 못 박고, 금액을 카탈로그 없는 세금 포함가로 실어 보낸다", async () => {
    const { fetchImpl, calls } = fakeFetch({ body: { data: { id: "txn_01new" } }, status: 201 });
    const out = await createTransaction(input, { fetchImpl, env });

    expect(out).toEqual({ id: "txn_01new" });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://sandbox-api.paddle.com/transactions");
    expect(calls[0].method).toBe("POST");
    expect(calls[0].headers.Authorization).toBe("Bearer key-1");
    expect(calls[0].body).toEqual({
      items: [
        {
          quantity: 1,
          price: {
            product_id: "pro_1",
            name: "チケット6枚",
            description: "チケット6枚",
            tax_mode: "internal",
            unit_price: { amount: "700", currency_code: "JPY" },
            // 수량을 1 로 묶는다 — 결제창에서 수량을 올리면 금액이 주문과 달라진다.
            quantity: { minimum: 1, maximum: 1 },
          },
        },
      ],
      currency_code: "JPY",
      collection_mode: "automatic",
      custom_data: { userId: "42" },
    });
  });

  it("운영 환경은 api.paddle.com 으로 간다", async () => {
    const { fetchImpl, calls } = fakeFetch({ body: { data: { id: "txn_01new" } } });
    await createTransaction(input, {
      fetchImpl,
      env: { ...env, PADDLE_ENV: "production" } as NodeJS.ProcessEnv,
    });
    expect(calls[0].url).toBe("https://api.paddle.com/transactions");
  });

  it("비 2xx 는 Paddle 오류 본문의 code 를 type 으로 실어 던진다", async () => {
    const { fetchImpl } = fakeFetch({
      body: { error: { type: "request_error", code: "invalid_field", detail: "bad currency" } },
      ok: false,
      status: 400,
    });
    const e = await createTransaction(input, { fetchImpl, env }).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(PaddleError);
    expect((e as PaddleError).type).toBe("invalid_field");
    expect((e as PaddleError).message).toBe("bad currency");
  });

  it("오류 본문이 JSON 이 아니어도 PaddleError 다", async () => {
    const fetchImpl = (async () =>
      ({
        ok: false,
        status: 502,
        json: async () => {
          throw new Error("not json");
        },
      }) as unknown as Response) as typeof fetch;
    await expect(createTransaction(input, { fetchImpl, env })).rejects.toBeInstanceOf(PaddleError);
  });

  it("응답에 거래 ID 가 없으면 던진다 — 주문 ID 로 쓸 값이다", async () => {
    const { fetchImpl } = fakeFetch({ body: { data: {} } });
    await expect(createTransaction(input, { fetchImpl, env })).rejects.toThrow();
  });

  it.each(["PADDLE_ENV", "PADDLE_API_KEY", "PADDLE_PRODUCT_ID"])(
    "%s 가 없으면 요청하지 않고 PaddleNotConfiguredError 다",
    async (name) => {
      const { fetchImpl, calls } = fakeFetch({ body: {} });
      const partial = { ...env } as Record<string, string>;
      delete partial[name];
      await expect(
        createTransaction(input, { fetchImpl, env: partial as unknown as NodeJS.ProcessEnv }),
      ).rejects.toBeInstanceOf(PaddleNotConfiguredError);
      expect(calls).toHaveLength(0);
    },
  );
});

describe("getTransaction", () => {
  it("거래 ID 를 URL 인코딩해 조회한다", async () => {
    const { fetchImpl, calls } = fakeFetch({ body: txn() });
    await getTransaction("txn/01", { fetchImpl, env });
    expect(calls[0].url).toBe("https://sandbox-api.paddle.com/transactions/txn%2F01");
    expect(calls[0].method).toBe("GET");
    expect(calls[0].headers.Authorization).toBe("Bearer key-1");
  });

  it("모르는 status 는 던진다 — 모르는 상태를 결제 완료로 오해하는 것보다 실패가 낫다", async () => {
    const { fetchImpl } = fakeFetch({ body: txn({ status: "refunded_maybe" }) });
    await expect(getTransaction("txn_01abc", { fetchImpl, env })).rejects.toThrow();
  });

  it("조회에는 상품 ID 가 필요 없다", async () => {
    const { fetchImpl } = fakeFetch({ body: txn() });
    const noProduct = { PADDLE_ENV: "sandbox", PADDLE_API_KEY: "key-1" } as unknown as NodeJS.ProcessEnv;
    await expect(getTransaction("txn_01abc", { fetchImpl, env: noProduct })).resolves.toBeDefined();
  });

  it("없는 거래는 PaddleError(not_found)", async () => {
    const { fetchImpl } = fakeFetch({
      body: { error: { code: "not_found", detail: "Entity not found" } },
      ok: false,
      status: 404,
    });
    const e = await getTransaction("txn_none", { fetchImpl, env }).catch((x: unknown) => x);
    expect((e as PaddleError).type).toBe("not_found");
  });
});

describe("lookupPaddle", () => {
  it.each([
    ["paid", "paid"],
    ["completed", "paid"],
    ["canceled", "dead"],
    ["draft", "waiting"],
    ["ready", "waiting"],
    ["billed", "waiting"],
    ["past_due", "waiting"],
  ])("status %s → %s", async (status, state) => {
    const { fetchImpl } = fakeFetch({ body: txn({ status }) });
    const p = await lookupPaddle("txn_01abc", { fetchImpl, env });
    expect(p.state).toBe(state);
  });

  it("금액은 최소 단위 문자열을 정수로, 통화와 거래 ID 를 같이 옮긴다", async () => {
    const { fetchImpl } = fakeFetch({ body: txn() });
    expect(await lookupPaddle("txn_01abc", { fetchImpl, env })).toEqual({
      state: "paid",
      currency: "USD",
      total: 450,
      transactionId: "txn_01abc",
    });
  });

  it("아직 합계가 없는 초안은 total 이 NaN 이다 — 어떤 주문 금액과도 같지 않다", async () => {
    const { fetchImpl } = fakeFetch({ body: txn({ status: "draft", details: null }) });
    const p = await lookupPaddle("txn_01abc", { fetchImpl, env });
    expect(p.state).toBe("waiting");
    expect(Number.isNaN(p.total)).toBe(true);
  });
});

describe("refundTransaction", () => {
  it("전액은 조회 없이 type: full 한 번이다", async () => {
    const { fetchImpl, calls } = fakeFetch({
      body: { data: { id: "adj_01", status: "pending_approval" } },
      status: 201,
    });
    await refundTransaction("txn_01abc", { reason: "실수로 결제했어요" }, { fetchImpl, env });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://sandbox-api.paddle.com/adjustments");
    expect(calls[0].method).toBe("POST");
    expect(calls[0].body).toEqual({
      action: "refund",
      transaction_id: "txn_01abc",
      reason: "실수로 결제했어요",
      type: "full",
    });
  });

  it("부분은 거래를 조회해 품목 ID 를 얻고, 금액을 세금 포함 최소 단위 문자열로 싣는다", async () => {
    const { fetchImpl, calls } = fakeFetch(
      { body: txn() },
      { body: { data: { id: "adj_01", status: "pending_approval" } }, status: 201 },
    );
    await refundTransaction("txn_01abc", { reason: "기타", amount: 300 }, { fetchImpl, env });

    expect(calls.map((c) => `${c.method} ${c.url}`)).toEqual([
      "GET https://sandbox-api.paddle.com/transactions/txn_01abc",
      "POST https://sandbox-api.paddle.com/adjustments",
    ]);
    expect(calls[1].body).toEqual({
      action: "refund",
      transaction_id: "txn_01abc",
      reason: "기타",
      type: "partial",
      tax_mode: "internal",
      items: [{ item_id: "txnitm_01xyz", type: "partial", amount: "300" }],
    });
  });

  it("접수(pending_approval)도 승인(approved)도 성공이다 — 승인은 Paddle 이 뒤에서 한다", async () => {
    for (const status of ["pending_approval", "approved"]) {
      const { fetchImpl } = fakeFetch({ body: { data: { id: "adj_01", status } }, status: 201 });
      await expect(
        refundTransaction("txn_01abc", { reason: "기타" }, { fetchImpl, env }),
      ).resolves.toBeUndefined();
    }
  });

  it("Paddle 이 거절하면 code 를 실어 던진다 — 호출자가 실패 시각을 찍는다", async () => {
    const { fetchImpl } = fakeFetch({
      body: {
        error: {
          code: "adjustment_transaction_invalid_status_for_refund",
          detail: "Transaction must be completed",
        },
      },
      ok: false,
      status: 400,
    });
    const e = await refundTransaction("txn_01abc", { reason: "기타" }, { fetchImpl, env }).catch(
      (x: unknown) => x,
    );
    expect(e).toBeInstanceOf(PaddleError);
    expect((e as PaddleError).type).toBe("adjustment_transaction_invalid_status_for_refund");
  });

  it("품목 ID 는 details.line_items 에서 읽는다 — 최상위 items 에는 ID 가 없다", async () => {
    const { fetchImpl, calls } = fakeFetch(
      {
        body: txn({
          details: { totals: { total: "450" }, line_items: [{ id: "txnitm_from_details" }] },
          items: [{ id: "txnitm_wrong_place", quantity: 1 }],
        }),
      },
      { body: { data: { id: "adj_01", status: "pending_approval" } }, status: 201 },
    );
    await refundTransaction("txn_01abc", { reason: "기타", amount: 300 }, { fetchImpl, env });
    expect((calls[1].body as { items: { item_id: string }[] }).items[0].item_id).toBe(
      "txnitm_from_details",
    );
  });

  it("부분 환불인데 거래에 품목이 없으면 조정을 만들지 않고 던진다", async () => {
    const { fetchImpl, calls } = fakeFetch({
      body: txn({ details: { totals: { total: "450" }, line_items: [] } }),
    });
    await expect(
      refundTransaction("txn_01abc", { reason: "기타", amount: 300 }, { fetchImpl, env }),
    ).rejects.toBeInstanceOf(PaddleError);
    expect(calls).toHaveLength(1);
  });

  it("키가 없으면 PaddleNotConfiguredError", async () => {
    const { fetchImpl } = fakeFetch({ body: {} });
    await expect(
      refundTransaction("txn_01abc", { reason: "기타" }, { fetchImpl, env: {} as NodeJS.ProcessEnv }),
    ).rejects.toBeInstanceOf(PaddleNotConfiguredError);
  });
});
