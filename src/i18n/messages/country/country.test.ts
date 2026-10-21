import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("country 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
    expect(t("ko").noResult).toBe("검색 결과가 없어요");
  });
});
