import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/report";
import { SectionHeading } from "./SectionHeading";
import { CardGrid } from "./CardGrid";
import { CtaCard } from "./CtaCard";
import { ctaHref } from "../_lib/cta";

export function CompatibilitySection({
  locale,
  good,
  clash,
  isLoggedIn,
}: {
  locale: Locale;
  good: string[];
  clash: string[];
  isLoggedIn: boolean;
}) {
  const m = t(locale).compat;
  return (
    <section className="mt-[72px]">
      <SectionHeading locale={locale} section="compatibility" />
      <CardGrid>
        <div className="border border-accent-200 bg-accent-50 rounded-2xl px-[22px] py-5">
          <div className="text-[13px] font-bold text-accent mb-2.5">{m.good}</div>
          <ul className="m-0 pl-[18px] text-sm text-slate-700 leading-[1.7] flex flex-col gap-1.5">
            {good.map((item, i) => (
              <li key={`${item}-${i}`}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="border border-slate-200 rounded-2xl px-[22px] py-5">
          <div className="text-[13px] font-bold text-slate-400 mb-2.5">{m.clash}</div>
          <ul className="m-0 pl-[18px] text-sm text-slate-700 leading-[1.7] flex flex-col gap-1.5">
            {clash.map((item, i) => (
              <li key={`${item}-${i}`}>{item}</li>
            ))}
          </ul>
        </div>
      </CardGrid>
      {/* 위 두 카드가 이미 "어떤 유형인가" 의 답이라, 같은 질문을 다시 묻지 않는다. */}
      <CtaCard
        title={m.cta.title}
        desc={m.cta.desc}
        label={m.cta.label}
        href={ctaHref("/match", isLoggedIn)}
      />
    </section>
  );
}
