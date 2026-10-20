"use client";

import { useFunnel } from "../../_context/FunnelContext";
import { formatCalendarLabel, formatTime } from "../../_lib/date";
import { useLocale } from "@/i18n/client";
import { findRegion, regionLabel } from "@/lib/regions";
import { countryLabel, countryTimeZones } from "@/lib/countries";
import { StepHeading } from "../StepHeading";

export function ReviewStep() {
  const { data } = useFunnel();
  const locale = useLocale();

  const rows: { k: string; v: string }[] = [
    { k: "이름", v: data.name.trim() || "-" },
    {
      k: "성별",
      v:
        data.gender === "male"
          ? "남성"
          : data.gender === "female"
          ? "여성"
          : "-",
    },
    {
      k: "생년월일",
      v: formatCalendarLabel(data.calendar, data.isLeapMonth, data.birth),
    },
    {
      k: "태어난 시간",
      v: data.timeKnown
        ? data.time
          ? formatTime(data.time)
          : "-"
        : "시간 모름",
    },
  ];

  if (data.timeKnown) {
    const bp = data.birthPlace;
    let placeLabel = "출생지 모름";
    if (bp && "regionId" in bp) {
      const r = findRegion(bp.country, bp.regionId);
      if (r) placeLabel = regionLabel(r, locale);
    } else if (bp) {
      // 타임존이 여럿인 나라만 존 이름을 붙인다 — 단일 나라의 존 이름은 다른 나라 것일 수 있다(덴마크 → Europe/Berlin).
      placeLabel =
        countryTimeZones(bp.country).length > 1
          ? `${countryLabel(bp.country, locale)} · ${bp.timeZone}`
          : countryLabel(bp.country, locale);
    }
    rows.push({ k: "출생지", v: placeLabel });
  }

  return (
    <div>
      <StepHeading
        title={
          <>
            입력 내용을
            <br className="md:hidden" /> 확인해주세요
          </>
        }
        sub="맞다면 분석을 시작할게요."
        gap="mb-6 md:mb-7"
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200 md:rounded-[18px]">
        {rows.map((r, i) => (
          <div
            key={r.k}
            className={`flex items-center justify-between px-[18px] py-[15px] md:px-5 md:py-[17px] ${
              i < rows.length - 1 ? "border-b border-slate-100" : ""
            }`}
          >
            <span className="text-[13px] text-slate-400 md:text-[13.5px]">{r.k}</span>
            <span className="text-[15px] font-semibold">{r.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
