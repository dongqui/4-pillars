import { createHmac, timingSafeEqual } from "node:crypto";

/** 서명이 이보다 오래됐거나 앞서 있으면 받지 않는다. 가로챈 요청을 나중에 다시 보내는 것을 막는다. */
const TOLERANCE_SEC = 300;

/**
 * Paddle 웹훅 서명 검증.
 *
 * 헤더는 `Paddle-Signature: ts=<unix초>;h1=<hex>` 이고, 서명은 `ts + ":" + 원문` 에 건
 * HMAC-SHA256 이다. 원문은 파싱 전의 문자열 그대로여야 한다 — JSON 으로 읽었다 다시 쓰면
 * 공백·키 순서가 달라져 반드시 어긋난다.
 *
 * 서버 SDK 를 넣지 않고 직접 계산하는 이유: 이게 전부라서다. 식은 테스트의 고정 벡터가 못 박는다.
 *
 * 던지지 않고 false 를 돌려준다 — 깨진 헤더는 장애가 아니라 "받을 수 없는 요청" 이다.
 *
 * 묵은 서명을 5분까지 받는 이유: 재전송된 요청이 해롭지 않다. 적립은 pending → paid 전이라
 * 한 번뿐이고, 금액은 본문이 아니라 Paddle 조회에서 읽는다. 그래서 폭을 빡빡하게 잡아
 * 시계가 조금 어긋난 정상 요청을 버리는 쪽이 더 손해다.
 */
export function verifyPaddleSignature(a: {
  rawBody: string;
  header: string | null;
  secret: string;
  now: Date;
}): boolean {
  if (!a.header) return false;

  let ts: string | null = null;
  const signatures: string[] = [];
  for (const part of a.header.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const key = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (key === "ts") ts = value;
    // h1 이 여럿일 수 있다 — 시크릿을 교체하는 동안 옛 것과 새 것으로 서명한 값이 같이 온다.
    else if (key === "h1") signatures.push(value);
  }
  if (ts === null || !/^\d+$/.test(ts) || signatures.length === 0) return false;

  const skew = Math.abs(a.now.getTime() / 1000 - Number(ts));
  if (skew > TOLERANCE_SEC) return false;

  const expected = createHmac("sha256", a.secret).update(`${ts}:${a.rawBody}`).digest();
  return signatures.some((hex) => {
    // 길이가 다르면 timingSafeEqual 이 던진다. hex 가 아닌 글자는 Buffer.from 이 조용히 버려
    // 길이가 줄어드므로 같은 검사에 걸린다.
    if (!/^[0-9a-f]+$/i.test(hex)) return false;
    const given = Buffer.from(hex, "hex");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
