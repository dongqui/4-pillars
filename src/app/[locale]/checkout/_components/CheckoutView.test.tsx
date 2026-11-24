import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const nav = vi.hoisted(() => ({ pathname: "/ko/checkout" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));
// 결제창 SDK 는 브라우저에서만 뜻이 있다. 렌더 테스트는 화면의 갈래만 본다.
vi.mock("@portone/browser-sdk/v2", () => ({ requestPayment: vi.fn() }));

import { CheckoutView } from "./CheckoutView";
import { t } from "@/i18n/messages/checkout";
import type { Locale } from "@/i18n/locales";
import type { PaymentMethodId } from "@/lib/payments/config";
import { currencyFor, providerFor } from "@/lib/payments/market";
import { listPackages } from "@/lib/payments/pricing";

const ALL: PaymentMethodId[] = ["card", "naver", "kakao", "toss"];

/** page.tsx 가 하는 조립을 그대로 따라 한다 — 언어가 통화를, 통화가 제공자를 정한다. */
function render(
  locale: Locale,
  over: { available?: PaymentMethodId[]; paddleReady?: boolean } = {},
): string {
  nav.pathname = `/${locale}/checkout`;
  const currency = currencyFor(locale);
  return renderToStaticMarkup(
    <CheckoutView
      next={`/${locale}/home`}
      balance={2}
      packages={listPackages(currency)}
      provider={providerFor(currency)}
      available={over.available ?? ALL}
      paddleReady={over.paddleReady ?? true}
    />,
  );
}

beforeEach(() => {
  nav.pathname = "/ko/checkout";
});

describe("CheckoutView — 원화(포트원)", () => {
  it("원화 가격과 결제수단 목록을 보여 준다 — 지금 화면 그대로다", () => {
    const html = render("ko");
    const m = t("ko");
    expect(html).toContain("₩1,000");
    expect(html).toContain("₩5,000");
    expect(html).toContain("₩10,000");
    expect(html).toContain(m.methods.card.name);
    expect(html).toContain(m.methods.naver.name);
    expect(html).toContain(m.methods.currency);
    expect(html).toContain(m.summary.secure);
  });

  it("Paddle 의 문구는 나오지 않는다", () => {
    const html = render("ko");
    const m = t("ko");
    expect(html).not.toContain(m.summary.securePaddle);
    expect(html).not.toContain(m.summary.merchantOfRecord);
    expect(html).not.toContain(m.paddle.desc);
  });

  it("Paddle 이 미설정이어도 잠기지 않는다 — 원화는 Paddle 을 쓰지 않는다", () => {
    const html = render("ko", { paddleReady: false });
    expect(html).not.toContain(t("ko").preparing.title);
    expect(html).toContain(t("ko").methods.card.name);
  });

  it("열린 수단이 없으면 준비 중으로 잠근다", () => {
    const html = render("ko", { available: [] });
    expect(html).toContain(t("ko").preparing.title);
    expect(html).not.toContain(t("ko").methods.card.name);
  });
});

describe("CheckoutView — 엔·달러(Paddle)", () => {
  it("일본어 화면은 엔화 가격을 보여 준다", () => {
    const html = render("ja");
    expect(html).toContain("¥150");
    expect(html).toContain("¥700");
    expect(html).toContain("¥1,300");
    expect(html).not.toContain("₩");
  });

  it.each(["en", "zh"] as const)("%s 화면은 달러 가격을 보여 준다", (locale) => {
    const html = render(locale);
    expect(html).toContain("$1.00");
    expect(html).toContain("$4.50");
    expect(html).toContain("$8.50");
    expect(html).not.toContain("₩");
  });

  it("결제수단 목록 대신 Paddle 안내 한 칸을 둔다 — 수단은 결제창이 고른다", () => {
    const html = render("ja");
    const m = t("ja");
    expect(html).toContain(m.paddle.desc);
    expect(html).toContain(m.paddle.currency("JPY"));
    expect(html).not.toContain(m.methods.naver.name);
    expect(html).not.toContain(m.methods.kakao.name);
    expect(html).not.toContain('name="payment-method"');
  });

  it("판매자가 Paddle 이라는 고지와 Paddle 보안 문구를 보여 준다", () => {
    for (const locale of ["ja", "en", "zh"] as const) {
      const html = render(locale);
      const m = t(locale).summary;
      expect(html).toContain(m.securePaddle);
      expect(html).toContain(m.merchantOfRecord);
      expect(html).not.toContain(m.secure);
    }
  });

  it("포트원 수단이 하나도 안 열려 있어도 잠기지 않는다", () => {
    const html = render("en", { available: [] });
    expect(html).not.toContain(t("en").preparing.title);
    expect(html).toContain(t("en").paddle.currency("USD"));
  });

  it("Paddle 이 미설정이면 준비 중으로 잠근다 — 가격은 그대로 보인다", () => {
    const html = render("en", { paddleReady: false });
    expect(html).toContain(t("en").preparing.title);
    expect(html).not.toContain(t("en").paddle.currency("USD"));
    expect(html).toContain("$4.50");
  });

  it("한글이 섞여 나가지 않는다", () => {
    for (const locale of ["ja", "en", "zh"] as const) {
      expect(render(locale)).not.toMatch(/\p{Script=Hangul}/u);
    }
  });
});
