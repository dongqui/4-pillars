import { Link } from "@/i18n/Link";
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/landing";
import { TICKET_PRICE_LABEL } from "../_lib/catalog";
import { ReportPreview } from "./ReportPreview";

interface HeroProps {
  locale: Locale;
  /** 로그인하지 않았으면 null. page.tsx 가 폴백까지 끝내고 넘긴다. */
  displayName: string | null;
}

const PRIMARY =
  "rounded-[14px] bg-accent px-7 py-4 text-base font-semibold text-white shadow-[0_12px_28px_-8px_rgba(37,99,235,.4)] hover:bg-accent-700";

export function Hero({ locale, displayName }: HeroProps) {
  const m = t(locale).hero;
  return (
    <section className="mx-auto max-w-[1120px] px-5 pb-[72px] pt-[clamp(56px,9vw,120px)] text-center md:px-8">
      <div className="mb-[30px] inline-flex items-center rounded-full bg-accent-50 px-3.5 py-[7px] text-[13.5px] font-semibold text-accent">
        {m.badge}
      </div>
      <h1 className="mb-[26px] text-[clamp(40px,7vw,78px)] font-bold leading-[1.04] tracking-[-0.045em]">
        {m.title1}
        <br />
        {m.title2}
      </h1>
      <p className="mx-auto mb-3.5 max-w-[560px] text-[clamp(19px,2.4vw,23px)] font-medium leading-[1.5] text-slate-700 [text-wrap:pretty]">
        {m.lead}
      </p>
      <p className="mx-auto mb-[30px] max-w-[460px] text-[16.5px] leading-[1.6] text-slate-400 [text-wrap:pretty]">
        {m.pricing.before}{" "}
        <strong className="whitespace-nowrap font-semibold text-slate-600">{m.pricing.free}</strong>
        {m.pricing.middle}{" "}
        <strong className="whitespace-nowrap font-semibold text-slate-600">
          {m.perTicket(TICKET_PRICE_LABEL)}
        </strong>
        {m.pricing.after}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {displayName === null ? (
          <Link href="/funnel?step=name" className={PRIMARY}>
            {m.ctaNew}
          </Link>
        ) : (
          <>
            <Link href="/home" className={PRIMARY}>
              {m.ctaMine}
            </Link>
          </>
        )}
      </div>
      {displayName !== null && (
        <p className="mt-4 text-[13.5px] text-slate-400">{m.welcomeBack(displayName)}</p>
      )}

      <ReportPreview locale={locale} />
    </section>
  );
}
