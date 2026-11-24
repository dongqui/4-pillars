import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { verifyPaddleSignature } from "./paddle-signature";

const secret = "pdl_ntfset_test";
const rawBody = '{"a":1}';
const ts = 1700000000;
const at = (offsetSec: number) => new Date((ts + offsetSec) * 1000);

function sign(body: string, t: number, s: string): string {
  return createHmac("sha256", s).update(`${t}:${body}`).digest("hex");
}

// HMAC-SHA256("pdl_ntfset_test", '1700000000:{"a":1}') — openssl 로 따로 계산해 적어 둔 값이다.
// 테스트가 구현과 같은 식으로만 서명하면 서로를 베낄 뿐이라, 이 벡터가 식을 못 박는다.
//   printf '1700000000:{"a":1}' | openssl dgst -sha256 -hmac "pdl_ntfset_test"
const FIXED = "8ac466428a64d5a7fb7eb7e3597a935221852b0ae1653ccabdfdc27361cc1907";

describe("verifyPaddleSignature", () => {
  it("서명은 `ts:본문` 에 건 HMAC-SHA256 hex 다", () => {
    expect(sign(rawBody, ts, secret)).toBe(FIXED);
    expect(
      verifyPaddleSignature({ rawBody, header: `ts=${ts};h1=${FIXED}`, secret, now: at(1) }),
    ).toBe(true);
  });

  it("본문이 한 글자라도 다르면 거부한다", () => {
    expect(
      verifyPaddleSignature({
        rawBody: '{"a":2}',
        header: `ts=${ts};h1=${FIXED}`,
        secret,
        now: at(1),
      }),
    ).toBe(false);
  });

  it("시크릿이 다르면 거부한다", () => {
    expect(
      verifyPaddleSignature({
        rawBody,
        header: `ts=${ts};h1=${FIXED}`,
        secret: "pdl_ntfset_other",
        now: at(1),
      }),
    ).toBe(false);
  });

  it("ts 를 바꿔 끼우면 거부한다 — 서명이 시각까지 묶는다", () => {
    expect(
      verifyPaddleSignature({ rawBody, header: `ts=${ts + 1};h1=${FIXED}`, secret, now: at(1) }),
    ).toBe(false);
  });

  it("5분 넘게 묵은 서명은 거부한다", () => {
    const header = `ts=${ts};h1=${FIXED}`;
    expect(verifyPaddleSignature({ rawBody, header, secret, now: at(300) })).toBe(true);
    expect(verifyPaddleSignature({ rawBody, header, secret, now: at(301) })).toBe(false);
  });

  it("미래의 서명도 같은 폭으로만 받는다 — 시계가 조금 어긋난 것까지다", () => {
    const header = `ts=${ts};h1=${FIXED}`;
    expect(verifyPaddleSignature({ rawBody, header, secret, now: at(-300) })).toBe(true);
    expect(verifyPaddleSignature({ rawBody, header, secret, now: at(-301) })).toBe(false);
  });

  it("h1 이 여럿이면 하나만 맞아도 통과한다 — 시크릿을 교체하는 동안 둘이 같이 온다", () => {
    const old = sign(rawBody, ts, "pdl_ntfset_old");
    expect(
      verifyPaddleSignature({
        rawBody,
        header: `ts=${ts};h1=${old};h1=${FIXED}`,
        secret,
        now: at(1),
      }),
    ).toBe(true);
  });

  it.each([
    ["헤더 없음", null],
    ["빈 문자열", ""],
    ["ts 없음", `h1=${FIXED}`],
    ["h1 없음", `ts=${ts}`],
    ["ts 가 숫자가 아님", `ts=abc;h1=${FIXED}`],
    ["h1 이 hex 가 아님", `ts=${ts};h1=zzzz`],
    ["h1 길이가 다름", `ts=${ts};h1=${FIXED.slice(0, 10)}`],
    ["형식이 깨짐", "garbage"],
  ])("%s 이면 던지지 않고 false 다", (_name, header) => {
    expect(verifyPaddleSignature({ rawBody, header, secret, now: at(1) })).toBe(false);
  });
});
