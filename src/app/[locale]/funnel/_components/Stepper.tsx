"use client";

import { type StepKey } from "../_lib/steps";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/funnel";

interface Props {
  index: number;
  steps: StepKey[];
}


export function Stepper({ index, steps }: Props) {
  const meta = t(useLocale()).stepper;
  const last = steps.length - 1;
  return (
    <nav className="mt-11 flex flex-col">
      {steps.map((key: StepKey, i: number) => {
        const active = i === index;
        const done = i < index;
        const m = meta[key];
        return (
          <div key={key} className="flex gap-[15px] items-start">
            <div className="flex flex-col items-center flex-none">
              <div
                className={`w-7 h-7 flex-none rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  done
                    ? "bg-accent text-white"
                    : active
                    ? "bg-white text-accent border-2 border-accent shadow-[0_0_0_4px_#EFF6FF]"
                    : "bg-white text-slate-300 border-2 border-dashed border-slate-200"
                }`}
              >
                {done ? "✓" : i + 1}
              </div>
              {i !== last && (
                <div
                  className="w-[2px] h-[26px] my-1.5 rounded-full transition-colors"
                  style={{ background: done ? "#2563EB" : "#E2E8F0" }}
                />
              )}
            </div>
            <div className={i !== last ? "pb-[22px]" : ""}>
              <div
                className={`text-[15.5px] transition-colors ${
                  active || done
                    ? "font-bold text-slate-900"
                    : "font-semibold text-slate-400"
                }`}
              >
                {m.label}
              </div>
              <div className={`text-[12.5px] text-slate-400 mt-0.5 ${active ? "" : "opacity-70"}`}>
                {m.sub}
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
