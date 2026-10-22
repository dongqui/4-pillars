"use client";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/checkout";
import { formatKrw } from "../_lib/pricing";
import { PayButton } from "./PayButton";

/**
 * 모바일 하단 고정 결제 바. 좁은 화면에서는 주문 요약이 스크롤 아래로 밀려나
 * 결제 버튼이 화면 밖에 있게 된다.
 */
export function StickyPayBar({
  amount,
  agreed,
  pending,
  onPay,
}: {
  amount: number;
  agreed: boolean;
  pending: boolean;
  onPay: () => void;
}) {
  const m = t(useLocale());
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-slate-200 bg-white/95 px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-[14px] sm:hidden">
      <div className="mx-auto flex max-w-[520px] items-center gap-3.5">
        <div className="flex-none">
          <div className="text-[11.5px] font-semibold text-slate-400">{m.summary.total}</div>
          <div className="text-xl leading-tight font-bold tracking-[-0.03em]">
            {formatKrw(amount)}
          </div>
        </div>
        <PayButton
          agreed={agreed}
          pending={pending}
          onPay={onPay}
          label={m.pay.button}
          className="flex-1"
        />
      </div>
    </div>
  );
}
