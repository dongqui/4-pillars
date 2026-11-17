"use client";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/checkout";
import type { Currency } from "@/lib/payments/currency";

/**
 * Paddle 시장(엔·달러)의 결제수단 자리. 수단은 Paddle 결제창이 구매자의 나라에 맞춰
 * 보여 주므로 여기서 고르게 하지 않는다 — 우리가 목록을 그리면 실제로 열리는 수단과 어긋난다.
 *
 * PaymentMethodList 와 같은 틀(제목 + 통화 표시)을 써서 원화 화면과 자리가 같다.
 */
export function PaddleNotice({ currency }: { currency: Currency }) {
  const m = t(useLocale()).paddle;
  return (
    <section className="rounded-[20px] border border-slate-200 bg-white px-4 py-5 shadow-[0_1px_3px_rgba(17,24,39,.04)] sm:p-6">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="m-0 text-[17px] font-bold tracking-[-0.02em]">{m.title}</h2>
        <span className="text-[12.5px] text-slate-300">{m.currency(currency)}</span>
      </div>
      <p className="m-0 text-[13.5px] leading-[1.6] text-slate-400 [text-wrap:pretty]">{m.desc}</p>
    </section>
  );
}
