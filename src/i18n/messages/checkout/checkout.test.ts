import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";
import { paymentMethods } from "@/app/[locale]/checkout/_lib/methods";

describe("checkout 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("결제 수단 목록은 순서를 methods.ts 가, 문구를 사전이 든다", () => {
    expect(paymentMethods("ko").map((m) => m.id)).toEqual(["card", "naver", "kakao", "toss"]);
    expect(paymentMethods("ko")[0].name).toBe("신용 · 체크카드");
    expect(paymentMethods("en")[0].name).not.toMatch(/\p{Script=Hangul}/u);
  });

  it("결제 버튼 금액 문구는 함수 값 — 통화 표기는 그대로 받는다", () => {
    expect(t("ko").summary.payAmount("₩5,000")).toBe("₩5,000 결제하기");
  });
});
