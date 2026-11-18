import { describe, it, expect } from "vitest";
import { keyTree, emptyLeaves, hangulLeaves } from "../parity";
import { messages, t } from "./index";

describe("legal 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    const base = keyTree(messages.ko);
    for (const [l, dict] of Object.entries(messages)) {
      expect(keyTree(dict), l).toEqual(base);
      expect(emptyLeaves(dict), l).toEqual([]);
    }
  });

  it("번역본 안내는 원문(ko)에만 없다", () => {
    expect(t("ko").translationNote).toBeNull();
    for (const l of ["ja", "en", "zh"] as const) expect(t(l).translationNote, l).toBeTruthy();
  });

  it("ja·en·zh 에 한글이 남지 않았다", () => {
    for (const l of ["ja", "en", "zh"] as const) expect(hangulLeaves(messages[l]), l).toEqual([]);
  });

  it("ko 의 약관·개인정보 이름은 common 사전과 같다 — 푸터 링크 글자가 바뀌지 않는다", async () => {
    const { t: common } = await import("../common");
    expect(t("ko").nav.terms).toBe(common("ko").legal.terms);
    expect(t("ko").nav.privacy).toBe(common("ko").legal.privacy);
  });
});
