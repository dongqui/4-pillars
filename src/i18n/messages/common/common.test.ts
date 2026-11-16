import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { messages, t } from "./index";
import { ko } from "./ko";
import { emptyLeaves, expectParity, keyTree } from "../parity";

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

describe("common 용어표와 공용 낱말", () => {
  it("용어표는 네 언어가 같은 키를 가진다", () => {
    expectParity(messages);
    expect(t("ko").terms.dayMaster).toBe("일간");
    expect(t("en").terms.tenGod.비견).toBe("Friend");
  });

  it("이용권 n장은 언어별 복수형을 안다", () => {
    expect(t("ko").tickets(3)).toBe("이용권 3장");
    expect(t("en").tickets(1)).toBe("1 ticket");
    expect(t("en").tickets(2)).toBe("2 tickets");
  });

  it("금액은 자기 시장의 통화만 단위를 뒤에 붙이고, 남의 통화는 기호로 적는다", () => {
    expect(t("ko").price(1000, "KRW")).toBe("1,000원");
    expect(t("ko").price(450, "USD")).toBe("$4.50");
    expect(t("ja").price(150, "JPY")).toBe("150円");
    expect(t("ja").price(5000, "KRW")).toBe("₩5,000");
    expect(t("en").price(450, "USD")).toBe("$4.50");
    expect(t("zh").price(850, "USD")).toBe("$8.50");
  });

  it("생년월일 라벨은 시각이 없으면 '시간 모름' 을 붙인다", () => {
    expect(t("ko").birthLabel("1990년 4월 5일", null)).toBe("1990년 4월 5일 · 시간 모름");
    expect(t("ko").birthLabel("1990년 4월 5일", "오전 7:20")).toBe("1990년 4월 5일 · 오전 7:20");
  });
});
