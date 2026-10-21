import { Link } from "@/i18n/Link";
import type { Locale } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";
import { t } from "@/i18n/messages/landing";
import { COMPANY } from "@/lib/company";
import { BrandLogo } from "@/components/BrandLogo";

interface FooterCtaProps {
  locale: Locale;
  /** 로그인하지 않았으면 null. CTA 문구가 갈린다. */
  displayName: string | null;
}

/**
 * 마지막 CTA + 푸터.
 *
 * 시안의 푸터는 로고 한 줄과 태그라인뿐이지만 법률 링크와 사업자정보는 그대로 둔다 —
 * 통신판매업자는 이 정보를 초기 화면에 노출할 의무가 있고, 랜딩이 그 자리다.
 * 어두운 배경이라 로고는 light 톤, 본문은 흰색 알파로 낮춰 쓴다.
 */
export function FooterCta({ locale, displayName }: FooterCtaProps) {
  const m = t(locale).footer;
  const legal = common(locale).legal;
  return (
    <section className="bg-slate-900 text-white">
      <div className="mx-auto max-w-[1120px] px-5 py-[clamp(64px,9vw,96px)] text-center md:px-8">
        <h2 className="mb-[18px] text-[clamp(30px,4.4vw,50px)] font-bold leading-[1.12] tracking-[-0.035em]">
          {m.title1}
          <br />
          {m.title2}
        </h2>
        <p className="mb-[38px] text-[clamp(16px,2vw,18px)] text-slate-400 [text-wrap:pretty]">
          {m.lead}
        </p>
        <Link
          href={displayName === null ? "/funnel?step=name" : "/home"}
          className="inline-block rounded-[15px] bg-accent px-[34px] py-[17px] text-[17px] font-semibold text-white shadow-[0_16px_40px_-12px_rgba(37,99,235,.5)] hover:bg-accent-700"
        >
          {displayName === null ? m.ctaNew : m.ctaMine}
        </Link>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3.5 px-5 py-7 md:px-8">
          <BrandLogo size="xs" tone="light" />
          <nav className="flex items-center gap-4 text-[13px] text-slate-400">
            <Link href="/terms" className="hover:text-white">
              {legal.terms}
            </Link>
            <Link href="/privacy" className="font-semibold hover:text-white">
              {legal.privacy}
            </Link>
          </nav>
        </div>
        <div className="mx-auto max-w-[1120px] space-y-0.5 px-5 pb-9 text-[12.5px] leading-6 text-slate-500 md:px-8">
          <p>
            {COMPANY.name} · {m.company.ceo} {COMPANY.ceo} · {m.company.registration}{" "}
            {COMPANY.registrationNumber} · {m.company.mailOrder} {COMPANY.mailOrderSalesNumber}
          </p>
          <p>{COMPANY.address}</p>
          <p>
            {m.company.phone}{" "}
            <a href={`tel:${COMPANY.phone}`} className="hover:text-white">
              {COMPANY.phone}
            </a>{" "}
            · {m.company.contact}{" "}
            <a href={`mailto:${COMPANY.contactEmail}`} className="hover:text-white">
              {COMPANY.contactEmail}
            </a>
          </p>
          <p className="pt-1 text-slate-600">{m.tagline}</p>
        </div>
      </div>
    </section>
  );
}
