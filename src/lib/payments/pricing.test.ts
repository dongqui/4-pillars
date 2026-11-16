import { describe, it, expect } from "vitest";
import { CURRENCIES } from "./currency";
import {
  TICKET_PACKAGE_IDS,
  creditedTickets,
  getPackage,
  listPackages,
  packageTickets,
  unitPrice,
} from "./pricing";

describe("가격표", () => {
  it("통화별 청구 금액 — 통화 최소 단위의 명시값이다", () => {
    expect(getPackage("t1", "KRW").amount).toBe(1000);
    expect(getPackage("t5", "KRW").amount).toBe(5000);
    expect(getPackage("t10", "KRW").amount).toBe(10000);
    expect(getPackage("t1", "JPY").amount).toBe(150);
    expect(getPackage("t5", "JPY").amount).toBe(700);
    expect(getPackage("t10", "JPY").amount).toBe(1300);
    expect(getPackage("t1", "USD").amount).toBe(100);
    expect(getPackage("t5", "USD").amount).toBe(450);
    expect(getPackage("t10", "USD").amount).toBe(850);
  });

  it("패키지는 자기 통화를 들고 다닌다 — 금액만 떼어 넘기면 단위를 잃는다", () => {
    expect(getPackage("t5", "JPY").currency).toBe("JPY");
    expect(listPackages("USD").every((p) => p.currency === "USD")).toBe(true);
  });

  it("listPackages 는 TICKET_PACKAGE_IDS 순서를 그대로 낸다 — 화면 순서가 여기서 정해진다", () => {
    for (const c of CURRENCIES) {
      expect(listPackages(c).map((p) => p.id)).toEqual([...TICKET_PACKAGE_IDS]);
    }
  });

  it("장수는 통화와 무관하다", () => {
    for (const c of CURRENCIES) {
      expect(listPackages(c).map((p) => [p.tickets, p.bonus])).toEqual([
        [1, 0],
        [5, 1],
        [10, 3],
      ]);
    }
  });

  it("어느 통화에서도 장수가 많은 패키지일수록 장당 단가가 싸다 — 묶음 유인이 사라지면 표가 잘못된 것이다", () => {
    for (const c of CURRENCIES) {
      const perTicket = listPackages(c).map((p) => p.amount / creditedTickets(p));
      for (let i = 1; i < perTicket.length; i++) {
        expect(perTicket[i]).toBeLessThan(perTicket[i - 1]);
      }
    }
  });

  it("Paddle 최소 결제액을 넘는다 — USD 0.70 · JPY 100", () => {
    expect(getPackage("t1", "USD").amount).toBeGreaterThanOrEqual(70);
    expect(getPackage("t1", "JPY").amount).toBeGreaterThanOrEqual(100);
  });
});

describe("creditedTickets · packageTickets", () => {
  it("기본 + 보너스", () => {
    expect(creditedTickets(getPackage("t5", "KRW"))).toBe(6);
    expect(creditedTickets(getPackage("t10", "USD"))).toBe(13);
    expect(creditedTickets(getPackage("t1", "JPY"))).toBe(1);
  });

  it("통화 없이도 적립 장수를 알 수 있다 — 옛 결제 행의 표시 폴백이 쓴다", () => {
    expect(packageTickets("t1")).toBe(1);
    expect(packageTickets("t5")).toBe(6);
    expect(packageTickets("t10")).toBe(13);
  });
});

describe("unitPrice", () => {
  it("그 통화의 이용권 한 장 정가(t1) — 환불의 쓴 장수 단가다", () => {
    expect(unitPrice("KRW")).toBe(1000);
    expect(unitPrice("JPY")).toBe(150);
    expect(unitPrice("USD")).toBe(100);
  });
});
