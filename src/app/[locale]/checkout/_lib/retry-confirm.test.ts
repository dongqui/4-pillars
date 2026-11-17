import { describe, it, expect, vi } from "vitest";
import { confirmWithRetry, type ConfirmAttempt } from "./retry-confirm";

const ok: ConfirmAttempt = { ok: true };
const notPaid: ConfirmAttempt = { ok: false, kind: "not_paid" };
/** 5xx·401 처럼 본문에 kind 가 없는 응답. */
const unknown: ConfirmAttempt = { ok: false, kind: null };

/** 준비한 응답을 순서대로 돌려준다. 마지막 응답은 되풀이된다. */
function attempts(...seq: ConfirmAttempt[]) {
  let i = 0;
  return vi.fn(async () => seq[Math.min(i++, seq.length - 1)]);
}

const opts = (over: Partial<Parameters<typeof confirmWithRetry>[1]> = {}) => ({
  tries: 5,
  delayMs: 2000,
  sleep: vi.fn(async () => {}),
  ...over,
});

describe("confirmWithRetry", () => {
  it("첫 응답이 확정이면 한 번만 묻고 기다리지 않는다", async () => {
    const post = attempts(ok);
    const o = opts();
    expect(await confirmWithRetry(post, o)).toBe("confirmed");
    expect(post).toHaveBeenCalledTimes(1);
    expect(o.sleep).not.toHaveBeenCalled();
  });

  it("아직 결제 전이면 간격을 두고 다시 묻는다 — 캡처가 몇 초 늦는 수단이 있다", async () => {
    const post = attempts(notPaid, notPaid, ok);
    const o = opts();
    expect(await confirmWithRetry(post, o)).toBe("confirmed");
    expect(post).toHaveBeenCalledTimes(3);
    expect(o.sleep).toHaveBeenCalledTimes(2);
    expect(o.sleep).toHaveBeenCalledWith(2000);
  });

  it("끝까지 결제 전이면 pending — 오류가 아니다, 웹훅이 뒤이어 적립한다", async () => {
    const post = attempts(notPaid);
    const o = opts({ tries: 3 });
    expect(await confirmWithRetry(post, o)).toBe("pending");
    expect(post).toHaveBeenCalledTimes(3);
    // 마지막 시도 뒤에는 기다리지 않는다 — 더 물을 것이 없다.
    expect(o.sleep).toHaveBeenCalledTimes(2);
  });

  it.each(["amount_mismatch", "currency_mismatch", "not_found"])(
    "서버가 분명히 판정한 실패(%s)는 다시 묻지 않고 failed — 기다려도 결과가 같다",
    async (kind) => {
      const post = attempts({ ok: false, kind });
      const o = opts();
      expect(await confirmWithRetry(post, o)).toBe("failed");
      expect(post).toHaveBeenCalledTimes(1);
      expect(o.sleep).not.toHaveBeenCalled();
    },
  );

  it("결제 전 뒤에 분명한 실패가 오면 거기서 멈춘다", async () => {
    const post = attempts(notPaid, { ok: false, kind: "amount_mismatch" });
    expect(await confirmWithRetry(post, opts())).toBe("failed");
    expect(post).toHaveBeenCalledTimes(2);
  });
});

// 이 함수가 불릴 때 돈은 이미 잡혔다. 모르는 것을 실패로 띄우면 사용자가 다시 결제한다.
describe("confirmWithRetry — 모르는 것은 실패가 아니다", () => {
  it("조회 장애·세션 만료(kind 없는 응답)는 다시 묻는다 — 한 번의 5xx 가 결제 실패는 아니다", async () => {
    const post = attempts(unknown, ok);
    expect(await confirmWithRetry(post, opts())).toBe("confirmed");
    expect(post).toHaveBeenCalledTimes(2);
  });

  it("끝까지 kind 없는 응답이면 pending 이다 — failed 가 아니다", async () => {
    const post = attempts(unknown);
    const o = opts({ tries: 4 });
    expect(await confirmWithRetry(post, o)).toBe("pending");
    expect(post).toHaveBeenCalledTimes(4);
  });

  it("모르는 kind 도 같다 — 서버에 실패 종류가 늘어도 붉은 오류로 새지 않는다", async () => {
    const post = attempts({ ok: false, kind: "something_new" });
    expect(await confirmWithRetry(post, opts({ tries: 2 }))).toBe("pending");
  });

  it("요청이 던져도(오프라인) 다시 묻는다 — 던진 것을 그대로 올리지 않는다", async () => {
    const post = vi
      .fn<() => Promise<ConfirmAttempt>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(ok);
    expect(await confirmWithRetry(post, opts())).toBe("confirmed");
    expect(post).toHaveBeenCalledTimes(2);
  });

  it("끝까지 던지면 pending 이다", async () => {
    const post = vi.fn(async (): Promise<ConfirmAttempt> => {
      throw new Error("offline");
    });
    expect(await confirmWithRetry(post, opts({ tries: 3 }))).toBe("pending");
    expect(post).toHaveBeenCalledTimes(3);
  });
});
