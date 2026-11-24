import { test, expect } from "vitest";
import { t as common } from "@/i18n/messages/common";
import { unitPrice } from "@/lib/payments/pricing";
import { FEATURE_COST, FEATURE_IDS } from "@/lib/tickets/features";
import { catalog, featurePriceLabel, ticketPriceLabel } from "./catalog";

const MENU_ITEMS = catalog("ko");

test("가격은 t1 패키지에서 파생된다 — 랜딩에 숫자를 따로 적지 않는다", () => {
  expect(ticketPriceLabel("ko")).toBe(common("ko").price(unitPrice("KRW"), "KRW"));
  const report = MENU_ITEMS.find((m) => m.title === "성향 리포트");
  expect(report?.price).toBe(common("ko").price(unitPrice("KRW"), "KRW"));
});

test("가격은 그 언어의 시장 통화로 찍힌다 — ko 는 지금 화면 그대로다", () => {
  expect(ticketPriceLabel("ko")).toBe("1,000원");
  expect(ticketPriceLabel("ja")).toBe("150円");
  expect(ticketPriceLabel("en")).toBe("$1.00");
  expect(ticketPriceLabel("zh")).toBe("$1.00");
});

test("유료 항목의 값은 장수 × 그 통화의 한 장 값이다", () => {
  expect(featurePriceLabel("en", "full_report")).toBe(
    common("en").price(FEATURE_COST.full_report * 100, "USD"),
  );
  expect(catalog("ja").filter((m) => m.paid).every((m) => m.price.endsWith("円"))).toBe(true);
  expect(catalog("en").filter((m) => m.paid).every((m) => m.price.startsWith("$"))).toBe(true);
});

test("유료 항목은 실제 판매 기능과 개수·순서가 같다", () => {
  expect(MENU_ITEMS.filter((m) => m.paid)).toHaveLength(FEATURE_IDS.length);
  expect(MENU_ITEMS.filter((m) => m.paid).map((m) => m.title)).toEqual([
    "성향 리포트",
    "두 사람 궁합",
    "고민상담",
    "한 해의 흐름",
  ]);
});

test("모든 항목이 갈 곳을 갖는다 — 랜딩에서 눌리면 열려야 한다", () => {
  expect(MENU_ITEMS.every((m) => m.href.startsWith("/"))).toBe(true);
  // 관계 지도는 랜딩에서 걷었다 — 카탈로그에 되돌아오면 알 수 있게 적어 둔다.
  expect(MENU_ITEMS.find((m) => m.title === "관계 지도")).toBeUndefined();
});

test("천 단위 구분자 — 서버·브라우저가 같은 문자열을 낸다", () => {
  expect(common("ko").price(1000, "KRW")).toBe("1,000원");
  expect(common("ko").price(10000, "KRW")).toBe("10,000원");
});

// 리포트에서 세운·대운을 걷어냈다. 상품 설명이 없는 것을 팔면 안 된다.
test("리포트 설명이 운세를 약속하지 않는다", () => {
  const report = MENU_ITEMS.find((m) => m.href === "/report");
  expect(report).toBeDefined();
  expect(report!.desc).not.toMatch(/올해|운세|대운|흐름/);
});
