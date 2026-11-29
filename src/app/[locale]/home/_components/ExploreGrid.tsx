"use client";

import { Link } from "@/i18n/Link";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/home";
import { isMapEnabled } from "@/lib/maps/enabled";
import { featurePriceLabel } from "../../_lib/catalog";

interface Props {
  /** 저장된 프로필이면 그 리포트로, 아직 계정이 없으면 드래프트 리포트(/report)로 */
  reportHref: string;
  /**
   * 상담 입구. 비로그인이어도 링크를 잠그지 않는다 — /consult 가 로그인으로
   * 넘긴다. 로그인 벽에서 흐름을 끊지 않는 피벗 정책과 같은 이유다.
   */
  consultHref: string;
}

const CARD =
  "flex flex-col overflow-hidden rounded-[18px] border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 md:px-5 md:py-[18px]";
const HEAD = "mb-[9px] flex items-center justify-between gap-2";
const EYEBROW = "text-[11.5px] font-bold tracking-[0.08em] text-slate-400";
/** 시안의 가격 배지. 무료는 파랑(accent-50/700), 유료는 회색(slate-100/600). */
const BADGE =
  "flex-none whitespace-nowrap rounded-full px-2 py-[3px] text-[11px] font-bold tracking-[-0.01em]";
const BADGE_FREE = `${BADGE} bg-accent-50 text-accent-700`;
const BADGE_PAID = `${BADGE} bg-slate-100 text-slate-600`;
const TITLE = "mb-[5px] text-base font-bold tracking-[-0.025em]";
const DESC =
  "mb-[18px] text-[13.5px] leading-[1.55] text-gray-500 [text-wrap:pretty]";
const CTA = "mt-auto whitespace-nowrap text-sm font-bold text-accent";

/**
 * 배지 문구는 문자열로 박지 않는다 — 랜딩과 같은 catalog 에서 이용권 단가로
 * 계산한다. 리포트만 예외로 "일부 무료" 를 덧붙인다(캐릭터·개요는 무료 구간).
 */
export function ExploreGrid({ reportHref, consultHref }: Props) {
  const locale = useLocale();
  const m = t(locale).explore;
  const report = m.partlyFree(featurePriceLabel(locale, "full_report"));
  return (
    <section className="mx-auto max-w-[780px] px-5 pb-9 pt-5 md:px-8 md:pb-[52px] md:pt-[26px]">
      <div className="grid grid-cols-1 items-stretch gap-2.5 md:grid-cols-2">
        <Link href={reportHref} className={CARD}>
          <div className={HEAD}>
            <span className={EYEBROW}>{m.report.eyebrow}</span>
            <span className={BADGE_PAID}>{report}</span>
          </div>
          <div className={TITLE}>{m.report.title}</div>
          <p className={DESC}>{m.report.desc}</p>
          <span className={CTA}>{m.report.cta}</span>
        </Link>

        <Link href="/flow" className={CARD}>
          <div className={HEAD}>
            <span className={EYEBROW}>{m.flow.eyebrow}</span>
            <span className={BADGE_PAID}>{featurePriceLabel(locale, "yearly_flow")}</span>
          </div>
          <div className={TITLE}>{m.flow.title}</div>
          <p className={DESC}>{m.flow.desc}</p>
          <span className={CTA}>{m.flow.cta}</span>
        </Link>

        <Link href={consultHref} className={CARD}>
          <div className={HEAD}>
            <span className={EYEBROW}>{m.consult.eyebrow}</span>
            <span className={BADGE_PAID}>{featurePriceLabel(locale, "consultation")}</span>
          </div>
          <div className={TITLE}>{m.consult.title}</div>
          <p className={DESC}>{m.consult.desc}</p>
          <span className={CTA}>{m.consult.cta}</span>
        </Link>

        {isMapEnabled() && (
          <Link href="/map" className={CARD}>
            <div className={HEAD}>
              <span className={EYEBROW}>{m.map.eyebrow}</span>
              <span className={BADGE_FREE}>{m.free}</span>
            </div>
            <div className={TITLE}>{m.map.title}</div>
            <p className={DESC}>{m.map.desc}</p>
            <span className={CTA}>{m.map.cta}</span>
          </Link>
        )}

        <Link href="/match" className={CARD}>
          <div className={HEAD}>
            <span className={EYEBROW}>{m.match.eyebrow}</span>
            <span className={BADGE_PAID}>{featurePriceLabel(locale, "compatibility")}</span>
          </div>
          <div className={TITLE}>{m.match.title}</div>
          <p className={DESC}>{m.match.desc}</p>
          <span className={CTA}>{m.match.cta}</span>
        </Link>
      </div>
    </section>
  );
}
