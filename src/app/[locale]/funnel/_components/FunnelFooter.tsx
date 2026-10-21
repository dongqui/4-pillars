"use client";

import { Button } from "@/components/Button";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/funnel";

interface Props {
  canNext: boolean;
  isLast: boolean;
  showBack: boolean;
  onNext: () => void;
  onBack: () => void;
}

export function FunnelFooter({ canNext, isLast, showBack, onNext, onBack }: Props) {
  const m = t(useLocale()).footer;
  return (
    <div className="flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={onBack}
        className={`hidden md:block text-[15px] font-semibold text-slate-500 hover:text-slate-900 py-3 px-1 cursor-pointer ${
          showBack ? "visible" : "invisible"
        }`}
      >
        {m.prev}
      </button>
      <Button
        onClick={onNext}
        disabled={!canNext}
        className="w-full rounded-[14px] px-10 py-4 text-base shadow-[0_6px_16px_rgba(37,99,235,.28)] md:w-auto md:shadow-[0_8px_20px_rgba(37,99,235,.28)]"
      >
        {isLast ? m.start : m.next}
      </Button>
    </div>
  );
}
