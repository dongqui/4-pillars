"use client";

import { useEffect, useMemo, useState } from "react";
import { useFunnel } from "../../_context/FunnelContext";
import { useLocale } from "@/i18n/client";
import {
  getRegions,
  regionLabel,
  DEFAULT_REGION_ID,
  localeToCountry,
  type Country,
  type RegionCountry,
} from "@/lib/regions";
import { CountrySelect } from "@/components/CountrySelect";
import { TimeZoneSelect, browserTimeZone } from "@/components/TimeZoneSelect";
import { StepHeading } from "../StepHeading";

const defaultPlace = (country: RegionCountry) => ({ country, regionId: DEFAULT_REGION_ID[country] });

export function BirthPlaceStep() {
  const { data, update } = useFunnel();
  const locale = useLocale();
  const [q, setQ] = useState("");

  // 진입 시 로케일의 국가 대표 지역을 프리셋. 시간을 알면 출생지는 늘 값이 있다 —
  // 타임존 없이는 시계 시각을 해석할 수 없어서 "출생지 모름"(null) 은 더 이상 없다.
  useEffect(() => {
    if (!data.birthPlace) update({ birthPlace: defaultPlace(localeToCountry(locale)) });
    // 최초 마운트 시 1회만 실행
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const place = data.birthPlace ?? defaultPlace(localeToCountry(locale));
  const country: Country = place.country;

  const selectCountry = (c: Country) =>
    update({
      birthPlace: c === "OTHER" ? { country: "OTHER", timeZone: browserTimeZone() } : defaultPlace(c),
    });

  const regions = useMemo(() => (country === "OTHER" ? [] : getRegions(country)), [country]);
  const query = q.trim().toLowerCase();
  const filtered = regions.filter((r) => regionLabel(r, locale).toLowerCase().includes(query));

  const selectedId = place.country === "OTHER" ? null : place.regionId;
  const isDefault = place.country !== "OTHER" && place.regionId === DEFAULT_REGION_ID[place.country];

  return (
    <div>
      <StepHeading
        title="어디서 태어났나요?"
        sub="출생지 시간대와 경도로 시(時)를 보정해요."
        gap="mb-5 md:mb-6"
      />

      <CountrySelect value={country} onChange={selectCountry} className="mb-3" />

      {place.country === "OTHER" ? (
        <>
          <TimeZoneSelect
            value={place.timeZone}
            onChange={(timeZone) => update({ birthPlace: { country: "OTHER", timeZone } })}
          />
          <p className="mt-2 text-xs text-slate-500">
            태어난 곳의 시간대만 골라요. 이 경우 경도 보정 없이 시계 시각으로 시(時)를 봐요.
          </p>
        </>
      ) : (
        <>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="지역 검색"
            aria-label="지역 검색"
            className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] outline-none placeholder:text-slate-300 focus:border-accent"
          />

          <ul className="max-h-[240px] overflow-y-auto rounded-[14px] border border-slate-200 divide-y divide-slate-100 md:max-h-[280px]">
            {filtered.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => update({ birthPlace: { country: place.country, regionId: r.id } })}
                  aria-pressed={selectedId === r.id}
                  className={`w-full cursor-pointer px-4 py-3 text-left text-[15px] transition-colors ${
                    selectedId === r.id
                      ? "bg-accent-50 font-semibold text-accent"
                      : "text-slate-700"
                  }`}
                >
                  {regionLabel(r, locale)}
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm text-slate-400">검색 결과가 없어요</li>
            )}
          </ul>

          <button
            type="button"
            onClick={() => update({ birthPlace: defaultPlace(place.country) })}
            aria-pressed={isDefault}
            className={`mt-3.5 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all md:mt-4 md:rounded-[13px] md:px-[18px] md:py-4 ${
              isDefault
                ? "border-2 border-accent bg-accent-50 text-accent"
                : "border border-slate-200 bg-white text-slate-500"
            }`}
          >
            <span className="text-[15px] md:text-base">{isDefault ? "●" : "○"}</span>
            잘 모르겠어요 (나라의 대표 지역으로 계산해요)
          </button>
        </>
      )}
    </div>
  );
}
