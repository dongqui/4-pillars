import { Link } from "@/i18n/Link";
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/home";

/**
 * 시안에 없는 화면. 프로필도 드래프트도 없는 상태로 홈에 닿는 길이 있다 —
 * 로그인 직후 첫 방문, 드래프트 만료, 홈 주소 직접 입력, 퍼널의 저장 실패.
 */
export function EmptyState({ locale }: { locale: Locale }) {
  const m = t(locale).empty;
  return (
    <section className="mx-auto max-w-[780px] px-5 pb-16 pt-14 text-center md:px-8">
      <p className="mb-2 text-[19px] font-bold tracking-[-0.025em]">{m.title}</p>
      <p className="mb-7 text-[14.5px] text-slate-400 [text-wrap:pretty]">{m.desc}</p>
      <Link
        href="/funnel?step=name"
        className="inline-block rounded-[14px] bg-accent px-7 py-4 text-base font-semibold text-white shadow-[0_12px_24px_-14px_rgba(37,99,235,.9)] hover:bg-accent-700"
      >
        {m.cta}
      </Link>
    </section>
  );
}
