import { describe, it, expect } from "vitest";
import { elementProfileCopy as engineCopy } from "@/lib/saju-core";
import { expectParity } from "../parity";
import {
  ageGapName,
  elementName,
  elementProfileCopy,
  messages,
  stemName,
  strengthName,
  tenGodName,
  tieName,
  yongsinTag,
} from "./index";

describe("saju 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("ko 어댑터는 엔진의 한국어 그대로", () => {
    expect(stemName("ko", "갑")).toBe("갑");
    expect(strengthName("ko", "신강")).toBe("신강");
    expect(tenGodName("ko", "비견")).toBe("비견");
    expect(yongsinTag("ko", "yongsin", "목")).toBe("용신 · 목");
  });

  it("이름은 common.terms 에서 온다 — en 은 영어, ja 는 한자", () => {
    expect(stemName("en", "갑")).toBe("甲");
    expect(elementName("en", "목")).toBe("Wood");
    expect(tenGodName("ja", "정인")).toBe("印綬");
  });

  it("saju 고유 값은 언어별 — 강약·육합충·나이차·용신 태그", () => {
    expect(strengthName("ja", "신강")).toBe("身強");
    expect(strengthName("en", "중화")).toBe("Balanced");
    expect(strengthName("zh", "신약")).toBe("身弱");
    expect(tieName("en", "원진")).toBe("Resentment");
    expect(ageGapName("ja", "한 세대 차")).toBe("一世代差");
    expect(yongsinTag("en", "yongsin", "목")).toBe("Useful God · Wood");
    expect(yongsinTag("zh", "huisin", "화")).toBe("喜神 · 火");
  });

  it("오행 프로필 문장은 그 언어의 오행 이름을 넣는다", () => {
    const v = { dominant: "목", lacking: "금", absent: ["금"], isBalanced: false } as const;
    const en = elementProfileCopy("en", v);
    expect(en.summary).toContain("Wood");
    expect(en.guiin).toContain("Metal");
    expect(en.absentNote).toContain("Metal");
    expect(elementProfileCopy("ja", { ...v, isBalanced: true }).summary).toBe(
      messages.ja.elementProfile.balanced,
    );
  });

  it("오행 프로필 문장은 ko 에서 엔진 함수와 같다", () => {
    const verdicts = [
      { dominant: "목", lacking: "금", absent: [], isBalanced: false },
      { dominant: "목", lacking: "금", absent: ["금"], isBalanced: false },
      { dominant: "토", lacking: "수", absent: [], isBalanced: true },
    ] as const;
    for (const v of verdicts) expect(elementProfileCopy("ko", v)).toEqual(engineCopy(v));
  });
});
