import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";
import { loadingPresets, loadingTips } from "@/components/loading/presets";

describe("loading 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("프리셋은 사전 문구 + 기대 시간으로 조립된다", () => {
    const p = loadingPresets("ko");
    expect(p.report.title).toBe("리포트를 쓰고 있어요");
    expect(p.report.expectedMs).toBe(40_000);
    expect(p.report.steps.at(-1)).toEqual({ label: "마무리", sub: "읽기 좋은 순서로 정리하고 있어요" });
    expect(p.consult.steps).toHaveLength(3);
    expect(loadingPresets("en").report.title).toBe(t("en").presets.report.title);
  });

  it("팁은 네 개 고정", () => {
    expect(loadingTips("ko")).toHaveLength(4);
    expect(loadingTips("ja")).toHaveLength(4);
  });
});
