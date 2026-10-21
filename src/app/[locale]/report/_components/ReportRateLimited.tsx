import { Link } from "@/i18n/Link";
import { getLocale } from "@/i18n/server";
import { t } from "@/i18n/messages/report";
import { loginHref } from "@/lib/nav/next-param";

/**
 * 비로그인 생성 한도에 걸렸을 때. 실패가 아니라 "잠시 기다리거나 로그인하면 된다"라서
 * ReportError 와 문구를 나눈다 — 다시 시도 버튼만 주면 눌러도 같은 화면이 나온다.
 */
export async function ReportRateLimited() {
  const locale = await getLocale();
  const m = t(locale).rateLimited;
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center py-[clamp(80px,20vw,160px)] text-center"
    >
      <div className="text-[22px] font-bold tracking-tight">{m.title}</div>
      <p className="mt-3 max-w-[400px] text-[15px] leading-[1.6] text-slate-500 [text-wrap:pretty]">
        {m.desc}
      </p>
      {/* 로그인하면 드래프트가 프로필로 승격되고, 콜백이 행선지를
          /report?profile=<새 id> 로 덮는다 — 여기서 id 를 알 필요가 없다.
          같은 화면의 LockedSections 도 같은 값을 쓴다. */}
      <Link
        href={loginHref("/report", locale)}
        className="mt-7 rounded-xl bg-accent px-5 py-[11px] text-[14.5px] font-semibold text-white hover:bg-accent-700"
      >
        {m.cta}
      </Link>
    </div>
  );
}
