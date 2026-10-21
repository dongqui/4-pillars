import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";
import { catalog } from "@/app/[locale]/_lib/catalog";

describe("landing 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("카탈로그는 무료 한 줄 + 유료 네 줄, 제목은 사전에서", () => {
    const items = catalog("ko");
    expect(items.map((i) => i.title)).toEqual(["내 캐릭터", "성향 리포트", "두 사람 궁합", "고민상담", "한 해의 흐름"]);
    expect(items[0].price).toBe("무료");
    expect(catalog("en")[0].title).toBe(t("en").catalog.character.title);
  });

  it("카드 스택의 '60가지 중 한 장' 은 함수 값", () => {
    expect(t("ko").cardStack.oneOf(60)).toBe("60가지 중 한 장");
  });
});
