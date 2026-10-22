import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("flow 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("기간 문구는 연·월 표기와 시기(초·중순·말)를 받아 어순을 언어가 정한다", () => {
    expect(t("ko").period("2027년 2월", "초", "2028년 2월", "초")).toBe("2027년 2월 초부터 2028년 2월 초까지");
    expect(t("en").period("February 2027", "early", "February 2028", "early")).toBe(
      "early February 2027 to early February 2028",
    );
  });

  it("달 이름은 언어별", () => {
    expect(t("ko").monthName(3)).toBe("3월");
    expect(t("en").monthName(3)).toBe("March");
  });
});
