"use client";

import { useFunnel } from "../../_context/FunnelContext";
import { useLocale } from "@/i18n/client";
import { formatDate, formatTime } from "@/i18n/format";
import { t as common } from "@/i18n/messages/common";
import { t } from "@/i18n/messages/funnel";
import { findRegion, regionLabel } from "@/lib/regions";
import { countryLabel, countryTimeZones } from "@/lib/countries";
import { StepHeading } from "../StepHeading";

export function ReviewStep() {
  const { data } = useFunnel();
  const locale = useLocale();
  const m = t(locale);
  const r = m.review;

  const rows: { k: string; v: string }[] = [
    { k: r.keys.name, v: data.name.trim() || "-" },
    {
      k: r.keys.gender,
      v: data.gender === "male" ? m.gender.male : data.gender === "female" ? m.gender.female : "-",
    },
    {
      k: r.keys.birth,
      v: r.calendarLabel(data.calendar, data.isLeapMonth, data.birth ? formatDate(locale, data.birth) : null),
    },
    {
      k: r.keys.time,
      v: data.timeKnown ? (data.time ? formatTime(locale, data.time) : "-") : common(locale).unknownTime,
    },
  ];

  if (data.timeKnown) {
    const bp = data.birthPlace;
    let placeLabel = r.unknownPlace;
    if (bp && "regionId" in bp) {
      const region = findRegion(bp.country, bp.regionId);
      if (region) placeLabel = regionLabel(region, locale);
    } else if (bp) {
      // 타임존이 여럿인 나라만 존 이름을 붙인다 — 단일 나라의 존 이름은 다른 나라 것일 수 있다(덴마크 → Europe/Berlin).
      placeLabel =
        countryTimeZones(bp.country).length > 1
          ? `${countryLabel(bp.country, locale)} · ${bp.timeZone}`
          : countryLabel(bp.country, locale);
    }
    rows.push({ k: r.keys.place, v: placeLabel });
  }

  return (
    <div>
      <StepHeading
        title={
          <>
            {r.title1}
            <br className="md:hidden" /> {r.title2}
          </>
        }
        sub={r.sub}
        gap="mb-6 md:mb-7"
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200 md:rounded-[18px]">
        {rows.map((row, i) => (
          <div
            key={row.k}
            className={`flex items-center justify-between px-[18px] py-[15px] md:px-5 md:py-[17px] ${
              i < rows.length - 1 ? "border-b border-slate-100" : ""
            }`}
          >
            <span className="text-[13px] text-slate-400 md:text-[13.5px]">{row.k}</span>
            <span className="text-[15px] font-semibold">{row.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
