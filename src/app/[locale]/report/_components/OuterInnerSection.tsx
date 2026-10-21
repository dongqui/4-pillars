import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/report";
import { SectionHeading } from "./SectionHeading";
import { CardGrid } from "./CardGrid";

export function OuterInnerSection({ locale, data }: { locale: Locale; data: { outward: string; inner: string } }) {
  const m = t(locale).outerInner;
  return (
    <section className="mt-[72px]">
      <SectionHeading locale={locale} section="outerVsInner" />
      <CardGrid>
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-[22px]">
          <div className="text-xs font-bold text-slate-400 tracking-[0.05em] mb-2.5">{m.outward}</div>
          <p className="text-[15px] text-slate-700 leading-[1.7] m-0 break-keep [text-wrap:pretty]">{data.outward}</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-[22px]">
          <div className="text-xs font-bold text-slate-400 tracking-[0.05em] mb-2.5">{m.inner}</div>
          <p className="text-[15px] text-slate-700 leading-[1.7] m-0 break-keep [text-wrap:pretty]">{data.inner}</p>
        </div>
      </CardGrid>
    </section>
  );
}
