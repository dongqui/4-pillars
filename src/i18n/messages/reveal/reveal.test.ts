import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("reveal 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("제목은 이름이 비면 '당신의'", () => {
    expect(t("ko").title("지우")).toBe("지우님의 사주 캐릭터");
    expect(t("ko").title("")).toBe("당신의 사주 캐릭터");
    expect(t("en").title("")).not.toMatch(/님/);
  });
});
