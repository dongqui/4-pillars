"use client";
import { useState } from "react";
import { Link } from "@/i18n/Link";
import { paymentMethods, type PaymentMethodId } from "../_lib/methods";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/checkout";
import { t as common } from "@/i18n/messages/common";
import { formatPrice, type TicketPackage, type TicketPackageId } from "../_lib/pricing";
import { usePayment } from "../_hooks/use-payment";
import type { Provider } from "@/lib/payments/market";
import { PaddleNotice } from "./PaddleNotice";
import { PaymentMethodList } from "./PaymentMethodList";
import { PackagePicker } from "./PackagePicker";
import { OrderSummary } from "./OrderSummary";
import { StickyPayBar } from "./StickyPayBar";

/**
 * 결제 화면의 상태를 가진 유일한 곳. 결제수단은 안내문을, 약관 동의는 결제 버튼
 * 두 개(인라인·고정 바)를 동시에 움직이므로 한 군데서 들고 내려보낸다.
 *
 * 디자인은 window.innerWidth 로 모바일을 갈랐지만 여기서는 CSS 미디어쿼리로 한다 —
 * 폭을 JS 로 재면 서버가 그린 첫 화면이 데스크톱으로 나왔다가 마운트 후 튄다.
 */
export function CheckoutView({
  next,
  balance,
  packages,
  provider,
  available,
  paddleReady,
}: {
  next: string;
  balance: number;
  /** 이 언어의 시장 통화로 읽은 가격표. 패키지가 통화를 들고 있다. */
  packages: TicketPackage[];
  /** 그 통화를 받는 제공자. 결제수단 자리와 안내 문구가 이걸로 갈린다. */
  provider: Provider;
  /** 포트원에서 지금 열어 둔 수단. Paddle 시장에서는 쓰지 않는다. */
  available: PaymentMethodId[];
  /** Paddle 결제창을 열 수 있는가(서버가 env 로 판단). 포트원 시장에서는 쓰지 않는다. */
  paddleReady: boolean;
}) {
  // 화면 순서는 PAYMENT_METHODS 가, 사용 가능 여부는 서버가 정한다.
  const locale = useLocale();
  const m = t(locale);
  const methods = paymentMethods(locale).filter((x) => available.includes(x.id));
  const [method, setMethod] = useState<PaymentMethodId>(methods[0]?.id ?? "card");
  // 기본 선택은 가운데 패키지다 — 첫 항목을 고르면 가장 싼 것만 팔린다.
  const [packageId, setPackageId] = useState<TicketPackageId>(
    packages[Math.floor(packages.length / 2)].id,
  );
  const [agreed, setAgreed] = useState(false);
  const { pay, status, error, notice } = usePayment(next);
  const pending = status === "pending";
  // 포트원은 열린 수단이 하나라도 있어야 하고, Paddle 은 수단을 결제창이 고르므로 설정만 본다.
  const ready = provider === "portone" ? methods.length > 0 : paddleReady;

  const pkg = packages.find((p) => p.id === packageId) ?? packages[0];
  // 수단은 포트원일 때만 보낸다 — Paddle 주문에는 수단이 없다.
  const onPay = () => pay(pkg, provider === "portone" ? method : undefined);

  return (
    <>
      <main className="mx-auto w-full max-w-[1040px] px-4 pt-6 pb-[132px] sm:px-6 sm:pt-[clamp(32px,5vw,56px)] sm:pb-[120px]">
        <div className="mb-[clamp(22px,4vw,32px)]">
          <Link
            href={next}
            className="mb-3 inline-block text-[13.5px] font-semibold text-slate-400 hover:text-slate-600"
          >
            {common(locale).backArrow}
          </Link>
          <h1 className="m-0 text-[clamp(24px,5vw,34px)] font-bold tracking-[-0.035em]">
            {m.title}
          </h1>
          <p className="mt-2 mb-0 text-[14px] text-slate-400">{m.balance(balance)}</p>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 min-[900px]:grid-cols-[minmax(0,1fr)_348px]">
          <div className="flex flex-col gap-5">
            <PackagePicker packages={packages} selected={packageId} onSelect={setPackageId} />
            {ready ? (
              provider === "portone" ? (
                <PaymentMethodList methods={methods} selected={method} onSelect={setMethod} />
              ) : (
                <PaddleNotice currency={pkg.currency} />
              )
            ) : (
              // 키가 없으면 정직하게 잠근다 — 빈 목록을 보여주고 버튼만 살려 두면
              // 사용자는 눌러 보고 나서야 안 된다는 걸 안다.
              <section className="rounded-[20px] border border-slate-200 bg-white px-4 py-8 text-center shadow-[0_1px_3px_rgba(17,24,39,.04)] sm:p-10">
                <p className="m-0 text-[15px] font-semibold tracking-[-0.01em]">
                  {m.preparing.title}
                </p>
                <p className="mt-2 mb-0 text-[13.5px] leading-[1.6] text-slate-400">
                  {m.preparing.desc}
                </p>
              </section>
            )}
          </div>

          <aside className="min-[900px]:sticky min-[900px]:top-6">
            <OrderSummary
              pkg={pkg}
              provider={provider}
              balance={balance}
              agreed={agreed}
              canPay={agreed && ready}
              pending={pending}
              onToggleAgree={() => setAgreed((v) => !v)}
              onPay={onPay}
            />
            <p className="mt-3.5 mr-1 ml-1 text-[12.5px] leading-[1.6] text-slate-300 [text-wrap:pretty]">
              {m.refundNote}
            </p>
          </aside>
        </div>
      </main>

      {error && (
        <p
          role="alert"
          className="mx-auto mb-4 w-full max-w-[1040px] px-4 text-[13.5px] font-semibold text-red-600 sm:px-6"
        >
          {error}
        </p>
      )}
      {notice && (
        // 오류가 아니다 — 결제창은 끝났고 확정을 기다리는 중이다. 붉은 글씨로 띄우면 다시 결제한다.
        <p
          role="status"
          className="mx-auto mb-4 w-full max-w-[1040px] px-4 text-[13.5px] font-semibold text-slate-600 sm:px-6"
        >
          {notice}
        </p>
      )}
      <StickyPayBar
        total={formatPrice(pkg)}
        agreed={agreed && ready}
        pending={pending}
        onPay={onPay}
      />
    </>
  );
}
