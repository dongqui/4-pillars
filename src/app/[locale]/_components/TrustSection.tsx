import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/landing";

export function TrustSection({ locale }: { locale: Locale }) {
  const m = t(locale).trust;
  return (
    <section
      id="trust"
      className="mx-auto max-w-[1120px] px-5 py-[clamp(56px,8vw,88px)] text-center md:px-8"
    >
      <h2 className="mb-4 text-[clamp(26px,3.6vw,42px)] font-bold tracking-[-0.03em]">{m.title}</h2>
      <p className="mb-[52px] text-[clamp(16px,2vw,18px)] text-slate-400 [text-wrap:pretty]">
        {m.lead}
      </p>
      <div className="flex flex-wrap items-stretch justify-center gap-5">
        {m.badges.map((badge) => (
          <div
            key={badge.title}
            className="min-w-[240px] max-w-[300px] flex-1 rounded-[20px] border border-slate-100 bg-white px-7 py-[30px] shadow-[0_1px_3px_rgba(15,23,42,.04)]"
          >
            <div
              aria-hidden
              className="mx-auto mb-[18px] flex h-[42px] w-[42px] items-center justify-center rounded-full bg-accent-50 text-[17px] text-accent"
            >
              ✓
            </div>
            <div className="text-[17px] font-bold tracking-[-0.01em]">{badge.title}</div>
            <p className="mt-2 text-sm leading-[1.55] text-slate-400 [text-wrap:pretty]">
              {badge.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
