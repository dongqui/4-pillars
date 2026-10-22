import { Link } from "@/i18n/Link";
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/flow";

/**
 * 이용권이 없어서 흐름을 못 열었을 때. MatchOutOfTickets 와 같은 판단이다.
 *
 * 정상 경로에서는 잘 나오지 않는다 — /flow 의 확인 화면(FlowConfirm)이 만들기
 * 전에 잔액을 확인하기 때문이다. 그 사이 다른 탭에서 이용권을 다 썼거나, 이
 * 링크를 직접 열었을 때만 여기 닿는다.
 *
 * 충전은 결제 페이지로 보내되 제자리(이 흐름)로 돌아오게 한다.
 */
export function FlowOutOfTickets({ locale, flowId }: { locale: Locale; flowId: string }) {
  const m = t(locale).result.tickets;
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center py-[clamp(80px,20vw,160px)] text-center"
    >
      <div className="text-[22px] font-bold tracking-tight">{m.title}</div>
      <p className="mt-3 max-w-[400px] text-[15px] leading-[1.6] text-slate-500 [text-wrap:pretty]">
        {m.desc}
      </p>
      <Link
        href={`/checkout?next=${encodeURIComponent(`/flow/${flowId}`)}`}
        className="mt-7 rounded-xl bg-accent px-5 py-[11px] text-[14.5px] font-semibold text-white hover:bg-accent-700"
      >
        {m.cta}
      </Link>
    </div>
  );
}
