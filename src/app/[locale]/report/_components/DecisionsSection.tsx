import type { Locale } from "@/i18n/locales";
import { SectionHeading } from "./SectionHeading";
import { axisRows } from "@/app/api/saju/_lib/sections";
import { t } from "@/i18n/messages/report";
import type { DecisionsContent } from "../_lib/report-content";

/**
 * 축이 고정된 섹션이라 라벨을 화면이 들고 있지 않는다 — report 사전의 axes 를 그 언어로 읽는다
 * (프롬프트는 같은 사전의 ko 를 읽는다, axes.ts).
 * 06 은 본문이 2~3문장이라 관계(09)의 두 칸 배치 대신 라벨을 본문 위에 얹는다.
 */
export function DecisionsSection({ locale, content }: { locale: Locale; content: DecisionsContent }) {
  const rows = axisRows(t(locale).axes.decisions, content);
  return (
    <section className="mt-[72px]">
      <SectionHeading locale={locale} section="decisions" />
      <div className="border border-slate-200 rounded-2xl overflow-hidden">
        {rows.map((row, i) => (
          <div
            key={row.label}
            className={`px-[22px] py-5 ${i < rows.length - 1 ? "border-b border-slate-100" : ""}`}
          >
            <div className="text-[13px] font-bold text-accent">{row.label}</div>
            <p className="text-sm text-slate-700 leading-[1.65] mt-1.5 mb-0 break-keep [text-wrap:pretty]">
              {row.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
