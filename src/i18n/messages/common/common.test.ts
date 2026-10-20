import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { messages, t } from "./index";
import { ko } from "./ko";
import { emptyLeaves, keyTree } from "../parity";

describe("common 사전", () => {
  it("네 언어의 키 트리가 ko 와 같다", () => {
    const base = keyTree(ko);
    for (const l of LOCALES) expect(keyTree(messages[l])).toEqual(base);
  });

  it("빈 문자열이 없다", () => {
    for (const l of LOCALES) expect(emptyLeaves(messages[l])).toEqual([]);
  });

  it("t 는 그 언어 사전을 돌려준다", () => {
    expect(t("ja").localeName).toBe("日本語");
    expect(t("en").back).toBe("Back");
    expect(t("ko")).toBe(ko);
  });
});
