import { z } from "zod";
import type { Currency } from "./currency";
import type { PaymentLookup } from "./lookup";
import {
  getPaddleApiKey,
  getPaddleEnvironment,
  getPaddleProductId,
  type PaddleEnvironment,
} from "./paddle-config";

/** 샌드박스와 운영은 주소부터 다르다. 키도 서로 통하지 않는다. */
export const PADDLE_API_BASE: Record<PaddleEnvironment, string> = {
  sandbox: "https://sandbox-api.paddle.com",
  production: "https://api.paddle.com",
};

/**
 * 거래 조회 응답 중 우리가 쓰는 부분만. 전부 받지 않는 이유는 포트원 스키마와 같다 —
 * Paddle 이 필드를 늘려도 흔들리지 않고, 무엇에 기대는지가 여기 다 적힌다.
 *
 * status enum 은 닫혀 있다: 모르는 상태가 오면 파싱에서 던진다. 모르는 상태를 "아직 결제 전" 으로
 * 흘려 행을 영원히 pending 에 두는 것보다, 5xx 로 드러나 사람이 판단하는 편이 낫다.
 */
const transactionSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["draft", "ready", "billed", "paid", "completed", "canceled", "past_due"]),
  currency_code: z.string(),
  /**
   * 금액은 통화 최소 단위의 문자열이다("450" = $4.50). 초안에는 합계가 없을 수 있다.
   *
   * line_items[].id 가 부분 환불이 요구하는 품목 ID(txnitm_…)다. 최상위 items[] 에는 이 ID 가
   * 없다 — 거기는 가격·수량뿐이다(Paddle 문서 "Create a transaction adjustment"). 우리 거래는 품목이 늘 하나다.
   */
  details: z
    .object({
      totals: z.object({ total: z.string() }),
      line_items: z.array(z.object({ id: z.string().nullish() })).default([]),
    })
    .nullish(),
});

export type PaddleTransaction = z.infer<typeof transactionSchema>;

export class PaddleError extends Error {
  /** Paddle 오류 본문의 code. 포트원의 type 과 같은 자리라 환불 핸들러가 구분 없이 읽는다. */
  readonly type: string | undefined;
  constructor(message: string, type?: string) {
    super(message);
    this.name = "PaddleError";
    this.type = type;
  }
}

/** 키가 없는 상태. 호출자는 이걸 503 으로 옮긴다 (장애가 아니라 미설정이다). */
export class PaddleNotConfiguredError extends Error {
  constructor() {
    super("PADDLE_ENV · PADDLE_API_KEY 가 설정되지 않았습니다");
    this.name = "PaddleNotConfiguredError";
  }
}

/** fetchImpl·env 를 주입받는 이유: 테스트가 네트워크와 process.env 를 건드리지 않는다. */
interface Opts {
  fetchImpl?: typeof fetch;
  env?: NodeJS.ProcessEnv;
}

/**
 * Paddle API 한 번. 성공하면 본문의 data 를, 아니면 PaddleError 를 낸다.
 *
 * 응답이 안 오면 15초에 끊는다 — 환불에서 영영 걸리면 DB 는 refunded 인데 실패 기록도
 * 메일도 없는 무음 경로가 된다(포트원 cancelPayment 와 같은 판단).
 */
async function call(path: string, init: { method: "GET" | "POST"; body?: unknown }, o: Opts): Promise<unknown> {
  const environment = getPaddleEnvironment(o.env);
  const apiKey = getPaddleApiKey(o.env);
  if (!environment || !apiKey) throw new PaddleNotConfiguredError();

  const doFetch = o.fetchImpl ?? fetch;
  const res = await doFetch(`${PADDLE_API_BASE[environment]}${path}`, {
    method: init.method,
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(15_000),
  });

  // 에러 응답도 본문이 JSON 이 아닐 수 있다(게이트웨이 오류 등). 파싱 실패를 삼킨다.
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const e = (body as { error?: { code?: string; detail?: string } } | null)?.error;
    throw new PaddleError(e?.detail ?? `Paddle ${init.method} ${path} 실패 (HTTP ${res.status})`, e?.code);
  }
  return (body as { data?: unknown } | null)?.data;
}

/**
 * POST /transactions — 결제창에 넘길 거래를 서버에서 만든다.
 *
 * 통화를 못 박는 이유: 그대로 두면 Paddle 이 구매자 국가로 통화를 고른다. 화면에 ¥700 을
 * 보여 주고 다른 통화로 청구하면 purchases.amount 대조가 깨지고 환불 계산이 통화를 넘나든다.
 *
 * 가격을 카탈로그 없는 가격(price 객체)으로 싣는 이유: 표를 아는 곳이 pricing.ts 하나여야 한다.
 * tax_mode: internal 은 "이 금액이 세금 포함가" 라는 뜻이다 — 세금은 Paddle 이 그 안에서 떼고,
 * 구매자가 내는 돈은 화면의 숫자 그대로다.
 *
 * 수량을 1 로 묶는다(quantity.minimum = maximum = 1). 묶지 않으면 Paddle 의 기본 범위가 1~100 이라
 * 결제창에 수량 조절이 생길 수 있고, 구매자가 2 로 올리면 돈은 두 배로 잡히는데 우리 확정은
 * 금액 불일치로 행을 내린다.
 *
 * custom_data.userId 는 대시보드에서 사람이 되짚으라고 남긴다. 확정은 이 값을 읽지 않는다 —
 * 거래 ID 가 곧 우리 주문 ID 라 매핑이 필요 없다.
 */
export async function createTransaction(
  a: { amount: number; currency: Currency; name: string; userId: string },
  o: Opts = {},
): Promise<{ id: string }> {
  const productId = getPaddleProductId(o.env);
  if (!productId) throw new PaddleNotConfiguredError();

  const data = await call(
    "/transactions",
    {
      method: "POST",
      body: {
        items: [
          {
            quantity: 1,
            price: {
              product_id: productId,
              name: a.name,
              description: a.name,
              tax_mode: "internal",
              unit_price: { amount: String(a.amount), currency_code: a.currency },
              quantity: { minimum: 1, maximum: 1 },
            },
          },
        ],
        currency_code: a.currency,
        collection_mode: "automatic",
        custom_data: { userId: a.userId },
      },
    },
    o,
  );
  return z.object({ id: z.string().min(1) }).parse(data);
}

/** GET /transactions/{id} — 거래 조회. 상태를 바꾸지 않는다. */
export async function getTransaction(id: string, o: Opts = {}): Promise<PaddleTransaction> {
  const data = await call(`/transactions/${encodeURIComponent(id)}`, { method: "GET" }, o);
  return transactionSchema.parse(data);
}

/**
 * Paddle 거래 상태를 세 갈래로 접는다.
 *
 * switch + never 인 이유는 포트원과 같다 — 스키마에 상태를 하나 추가하면 여기서 컴파일이 깨진다.
 *
 * paid 와 completed 를 같이 "결제됨" 으로 본다: paid 는 돈이 잡혔고 Paddle 내부 처리만 남은
 * 상태다. 몇 초 뒤 completed 가 되는데, 그때까지 기다릴 이유가 없다.
 */
function classify(status: PaddleTransaction["status"]): PaymentLookup["state"] {
  switch (status) {
    case "paid":
    case "completed":
      return "paid";
    case "canceled":
      return "dead";
    // draft·ready: 결제창이 아직 열려 있거나 열기 전이다. billed·past_due 는 청구서 결제용이라
    // 우리 거래(자동 수금)에는 나오지 않지만, 나온다면 "아직 돈이 안 잡혔다" 는 뜻이다.
    case "draft":
    case "ready":
    case "billed":
    case "past_due":
      return "waiting";
    default: {
      const exhaustive: never = status;
      return exhaustive;
    }
  }
}

/**
 * 확정이 보는 조회. 금액은 문자열을 정수로 옮긴다 — 합계가 없는 초안은 NaN 이 되고,
 * NaN 은 어떤 주문 금액과도 같지 않다(그 전에 waiting 으로 물러나므로 대조까지 가지도 않는다).
 */
export async function lookupPaddle(id: string, o: Opts = {}): Promise<PaymentLookup> {
  const t = await getTransaction(id, o);
  return {
    state: classify(t.status),
    currency: t.currency_code,
    total: Number(t.details?.totals.total ?? NaN),
    transactionId: t.id,
  };
}

/**
 * POST /adjustments — 환불. 포트원의 cancelPayment 와 같은 자리다.
 *
 * 성공의 뜻이 다르다: Paddle 환불은 접수(pending_approval)로 들어가 Paddle 이 뒤에서 승인한다
 * (샌드박스는 10분마다 자동 승인). 그래서 2xx 면 응답의 status 를 보지 않고 끝낸다 —
 * 거절은 adjustment.updated 웹훅으로 온다.
 *
 * 부분 환불은 품목 ID(details.line_items[].id)가 필요해 조회를 한 번 더 한다. tax_mode: internal 은 거래를 만들 때와
 * 같은 뜻이다 — 우리가 계산한 환불액이 세금 포함 금액이다.
 *
 * 거래가 completed 가 아니면(결제 직후 몇 초의 paid) Paddle 이 거절한다. 재시도하지 않는다 —
 * 호출자가 실패 시각을 찍고 운영자가 대시보드에서 마저 한다.
 */
export async function refundTransaction(
  id: string,
  a: { reason: string; amount?: number },
  o: Opts = {},
): Promise<void> {
  const base = { action: "refund", transaction_id: id, reason: a.reason };

  if (a.amount === undefined) {
    await call("/adjustments", { method: "POST", body: { ...base, type: "full" } }, o);
    return;
  }

  const itemId = (await getTransaction(id, o)).details?.line_items[0]?.id;
  if (!itemId) throw new PaddleError(`Paddle 거래 ${id} 에 환불할 품목이 없습니다`, "no_items");

  await call(
    "/adjustments",
    {
      method: "POST",
      body: {
        ...base,
        type: "partial",
        tax_mode: "internal",
        items: [{ item_id: itemId, type: "partial", amount: String(a.amount) }],
      },
    },
    o,
  );
}
