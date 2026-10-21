import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("menu 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("호칭은 언어별 — ko 는 '님', en 은 이름만", () => {
    expect(t("ko").honorific("지우")).toBe("지우님");
    expect(t("ja").honorific("Yuki")).toBe("Yukiさん");
    expect(t("en").honorific("Alex")).toBe("Alex");
  });

  it("문의 항목 셋의 라벨이 있다", () => {
    expect(t("ko").support).toEqual({ error: "오류 문의", feedback: "피드백 보내기", refund: "환불 요청" });
  });
});
