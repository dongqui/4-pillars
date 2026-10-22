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

describe("login 사전 — 브랜드 이름", () => {
  it("제목·약관 문장은 브랜드 이름을 받는 함수 값 — 이름은 common 한 곳에서 온다(P6 가 바꾼다)", () => {
    expect(t("ko").title("사주")).toBe("사주에 오신 걸 환영해요");
    expect(t("ko").notice.before("사주")).toBe("계속하면 사주의 ");
    for (const l of ["ja", "en", "zh"] as const) {
      expect(t(l).title("BRAND")).toContain("BRAND");
      expect(t(l).notice.before("BRAND")).toContain("BRAND");
      expect(t(l).title("BRAND")).not.toContain("Saju");
      expect(t(l).notice.before("BRAND")).not.toContain("Saju");
    }
  });
});
