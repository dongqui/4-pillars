import { describe, expect, it } from "vitest";
import { OTHER_OPTION } from "./types";
import { optionLabel, purchaseLabel } from "./label";

/** 운영자가 읽는 티켓·메일 라벨이라 한국어 고정이다. */
describe("optionLabel", () => {
  it("라벨은 제목 · 부제", () => {
    expect(
      optionLabel({
        target: { kind: "compatibility", ref: "5" },
        detail: { kind: "compatibility", names: ["동진", "민수"] },
        createdAt: null,
      }),
    ).toBe("궁합 · 동진 × 민수");
  });

  it("기타는 '기타'", () => {
    expect(optionLabel(OTHER_OPTION)).toBe("기타");
  });

  it("지워진 대상은 '삭제된 항목'", () => {
    expect(
      optionLabel({ target: { kind: "full_report", ref: "1" }, detail: { kind: "full_report", profileName: null }, createdAt: null }),
    ).toBe("리포트 · 삭제된 항목");
  });
});

describe("purchaseLabel", () => {
  it("이용권 N장 · M원", () => {
    expect(purchaseLabel(6, 5000)).toBe("이용권 6장 · 5,000원");
    expect(purchaseLabel(null, 1000)).toBe("이용권 · 1,000원");
  });
});
