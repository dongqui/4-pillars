import { describe, it, expect, vi } from "vitest";
import { confirmWithRetry, type ConfirmAttempt } from "./retry-confirm";

const ok: ConfirmAttempt = { ok: true };
const notPaid: ConfirmAttempt = { ok: false, kind: "not_paid" };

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

  it.each(["amount_mismatch", "currency_mismatch", "not_found", null])(
    "그 밖의 실패(%s)는 다시 묻지 않고 failed — 기다려도 결과가 같다",
    async (kind) => {
      const post = attempts({ ok: false, kind });
      const o = opts();
      expect(await confirmWithRetry(post, o)).toBe("failed");
      expect(post).toHaveBeenCalledTimes(1);
      expect(o.sleep).not.toHaveBeenCalled();
    },
  );

  it("결제 전 뒤에 다른 실패가 오면 거기서 멈춘다", async () => {
    const post = attempts(notPaid, { ok: false, kind: "amount_mismatch" });
    expect(await confirmWithRetry(post, opts())).toBe("failed");
    expect(post).toHaveBeenCalledTimes(2);
  });

  it("요청이 던지면 그대로 올린다 — 네트워크 오류를 결제 전으로 접지 않는다", async () => {
    const post = vi.fn(async (): Promise<ConfirmAttempt> => {
      throw new Error("offline");
    });
    await expect(confirmWithRetry(post, opts())).rejects.toThrow("offline");
  });
});
