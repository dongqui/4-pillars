/** 완료 API 한 번의 결과. kind 는 서버 confirm.ts 의 실패 종류 그대로다(없으면 null). */
export type ConfirmAttempt = { ok: true } | { ok: false; kind: string | null };

/**
 * confirmed: 적립까지 끝났다.
 * pending:   결제창은 끝났는데 아직 돈이 안 잡혔다 — 오류가 아니고, 웹훅이 뒤이어 적립한다.
 * failed:    기다려도 달라지지 않는 실패.
 */
export type ConfirmOutcome = "confirmed" | "pending" | "failed";

/** 서버가 "아직 결제 전" 을 알리는 kind. 이것만 다시 묻는다. */
const NOT_PAID = "not_paid";

/**
 * Paddle 결제창이 닫힌 뒤의 확정. 아직 결제 전이면 간격을 두고 몇 번 더 묻는다.
 *
 * 포트원은 결제창이 승인까지 끝내고 돌아와 한 번이면 되지만, Paddle 은 결제창의 완료 이벤트가
 * 거래 상태(paid)보다 한 박자 먼저 올 수 있고, 위챗페이처럼 캡처가 늦는 수단도 있다.
 *
 * 끝까지 결제 전이어도 실패로 접지 않는다 — 돈은 곧 잡히고 웹훅이 적립한다. 여기서 오류를
 * 띄우면 사용자는 결제가 안 된 줄 알고 다시 결제한다.
 *
 * sleep 을 주입받는 이유: 테스트가 실제로 기다리지 않는다.
 */
export async function confirmWithRetry(
  post: () => Promise<ConfirmAttempt>,
  o: { tries: number; delayMs: number; sleep?: (ms: number) => Promise<void> },
): Promise<ConfirmOutcome> {
  const sleep = o.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));

  for (let i = 0; i < o.tries; i++) {
    const r = await post();
    if (r.ok) return "confirmed";
    if (r.kind !== NOT_PAID) return "failed";
    if (i < o.tries - 1) await sleep(o.delayMs);
  }
  return "pending";
}
