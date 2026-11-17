import { describe, it, expect } from "vitest";
import {
  getPaddleApiKey,
  getPaddleClientToken,
  getPaddleEnvironment,
  getPaddleProductId,
  getPaddleWebhookSecret,
  paddleReady,
} from "./paddle-config";

const full = {
  PADDLE_ENV: "sandbox",
  PADDLE_API_KEY: "key-1",
  PADDLE_CLIENT_TOKEN: "token-1",
  PADDLE_WEBHOOK_SECRET: "wh-1",
  PADDLE_PRODUCT_ID: "pro_1",
};

const env = (o: Record<string, string>) => o as unknown as NodeJS.ProcessEnv;

describe("Paddle 설정", () => {
  it("다섯 값을 각자의 이름에서 읽는다", () => {
    const e = env(full);
    expect(getPaddleEnvironment(e)).toBe("sandbox");
    expect(getPaddleApiKey(e)).toBe("key-1");
    expect(getPaddleClientToken(e)).toBe("token-1");
    expect(getPaddleWebhookSecret(e)).toBe("wh-1");
    expect(getPaddleProductId(e)).toBe("pro_1");
  });

  it("환경은 sandbox·production 둘뿐이다 — 오타를 운영으로 읽지 않는다", () => {
    expect(getPaddleEnvironment(env({ PADDLE_ENV: "production" }))).toBe("production");
    expect(getPaddleEnvironment(env({ PADDLE_ENV: "live" }))).toBeNull();
    expect(getPaddleEnvironment(env({ PADDLE_ENV: "Sandbox" }))).toBeNull();
    expect(getPaddleEnvironment(env({}))).toBeNull();
  });

  it("빈 문자열·공백은 미설정이다", () => {
    expect(getPaddleApiKey(env({ PADDLE_API_KEY: "" }))).toBeNull();
    expect(getPaddleApiKey(env({ PADDLE_API_KEY: "   " }))).toBeNull();
  });
});

describe("paddleReady", () => {
  it("다섯이 다 있으면 결제창을 연다", () => {
    expect(paddleReady(env(full))).toBe(true);
  });

  it.each(Object.keys(full))("%s 하나만 빠져도 잠근다 — 확정할 수 없으면 열지 않는다", (name) => {
    const partial: Record<string, string> = { ...full };
    delete partial[name];
    expect(paddleReady(env(partial))).toBe(false);
  });

  it("아무것도 없으면 잠근다", () => {
    expect(paddleReady(env({}))).toBe(false);
  });
});
