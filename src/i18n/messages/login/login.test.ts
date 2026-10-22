import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";
import { SOCIAL_PROVIDERS } from "@/app/[locale]/login/_components/providers";

describe("login 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("공급자 표시명은 언어별 표기 — 고유명사라도 ja 는 가타카나", () => {
    expect(t("ko").provider.kakao).toBe("카카오로 계속하기");
    expect(t("ja").provider.kakao).toBe("カカオで続ける");
  });

  it("공급자 표시명이 SOCIAL_PROVIDERS 와 같은 집합", () => {
    expect(Object.keys(t("ko").provider).sort()).toEqual([...SOCIAL_PROVIDERS].sort());
  });
});
