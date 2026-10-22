import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/flow";

/**
 * 시간당 생성 한도에 걸렸을 때. MatchRateLimited 와 같은 판단으로 CTA 가 없다 —
 * 계정별 시간 한도라 지금 할 수 있는 일이 없고, 이 URL 로 돌아오면 이어서
 * 만들어진다.
 */
export function FlowRateLimited({ locale }: { locale: Locale }) {
  const m = t(locale).result.limited;
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center py-[clamp(80px,20vw,160px)] text-center"
    >
      <div className="text-[22px] font-bold tracking-tight">{m.title}</div>
      <p className="mt-3 max-w-[400px] text-[15px] leading-[1.6] text-slate-500 [text-wrap:pretty]">
        {m.desc}
      </p>
    </div>
  );
}
