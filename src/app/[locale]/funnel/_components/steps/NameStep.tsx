"use client";

import { useFunnel } from "../../_context/FunnelContext";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/funnel";
import { StepHeading } from "../StepHeading";

export function NameStep() {
  const { data, update } = useFunnel();
  const m = t(useLocale()).name;
  return (
    <div>
      <StepHeading title={m.title} sub={m.sub} gap="mb-9 md:mb-10" />
      <input
        value={data.name}
        onChange={(e) => update({ name: e.target.value })}
        placeholder={m.placeholder}
        aria-label={m.aria}
        maxLength={20}
        autoFocus
        className="w-full border-0 border-b-2 border-slate-200 focus:border-accent outline-none py-2 md:py-2.5 px-0.5 text-[26px] md:text-[30px] font-bold text-slate-900 placeholder:text-slate-300"
      />
    </div>
  );
}
