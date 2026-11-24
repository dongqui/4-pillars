/** 완료 API 한 번의 결과. kind 는 서버 confirm.ts 의 실패 종류 그대로다(5xx·401 처럼 본문에 없으면 null). */
export type ConfirmAttempt = { ok: true } | { ok: false; kind: string | null };

/**
 * confirmed: 적립까지 끝났다.
 * pending:   결제창은 끝났는데 아직 확정을 못 봤다 — 오류가 아니고, 웹훅이 뒤이어 적립한다.
 * failed:    기다려도 달라지지 않는 실패.
 */
export type ConfirmOutcome = "confirmed" | "pending" | "failed";

/**
 * 다시 물어도 답이 같은 실패. 서버가 결제를 보고 "이 주문의 결제가 아니다" 라고 판정한 경우뿐이다.
 * 여기 없는 것은 전부 "아직 모른다" 로 본다.
 */
const DEFINITIVE: readonly string[] = ["amount_mismatch", "currency_mismatch", "not_found"];

/**
 * Paddle 결제창이 결제 완료를 알린 뒤의 확정. 확정을 못 보면 간격을 두고 몇 번 더 묻는다.
 *
 * 포트원은 결제창이 승인까지 끝내고 돌아와 한 번이면 되지만, Paddle 은 결제창의 완료 이벤트가
 * 거래 상태(paid)보다 한 박자 먼저 올 수 있고, 위챗페이처럼 캡처가 늦는 수단도 있다.
 *
 * 이 함수가 불리는 시점에 돈은 이미 잡혔다(또는 곧 잡힌다). 그래서 모르는 것을 실패로 접지 않는다:
 * "아직 결제 전"(not_paid)은 물론이고, 조회 장애(5xx)·세션 만료(401)·네트워크 오류도 다시 묻고,
 * 끝까지 못 보면 pending 이다 — 웹훅이 적립한다. 여기서 붉은 오류를 띄우면 사용자는 결제가 안 된
 * 줄 알고 다시 결제한다. 실패로 보는 것은 서버가 분명히 판정한 DEFINITIVE 뿐이다.
 *
 * sleep 을 주입받는 이유: 테스트가 실제로 기다리지 않는다.
 */
export async function confirmWithRetry(
  post: () => Promise<ConfirmAttempt>,
  o: { tries: number; delayMs: number; sleep?: (ms: number) => Promise<void> },
): Promise<ConfirmOutcome> {
  const sleep = o.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));

  for (let i = 0; i < o.tries; i++) {
    // 요청이 던져도(오프라인·연결 끊김) 한 번의 "모름" 일 뿐이다.
    const r = await post().catch((): ConfirmAttempt => ({ ok: false, kind: null }));
    if (r.ok) return "confirmed";
    if (r.kind !== null && DEFINITIVE.includes(r.kind)) return "failed";
    if (i < o.tries - 1) await sleep(o.delayMs);
  }
  return "pending";
}
