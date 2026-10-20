"use client";

import { useEffect, useMemo, useState } from "react";
import { useFunnel } from "../../_context/FunnelContext";
import { useLocale } from "@/i18n/client";
import {
  getRegions,
  regionLabel,
  isRegionCountry,
  DEFAULT_REGION_ID,
  localeToCountry,
  type BirthPlaceInput,
  type RegionCountry,
} from "@/lib/regions";
import { countryTimeZones } from "@/lib/countries";
import { CountryCombobox } from "@/components/CountryCombobox";
import { TimeZoneSelect, preferredTimeZone } from "@/components/TimeZoneSelect";
import { StepHeading } from "../StepHeading";

const defaultPlace = (country: RegionCountry): BirthPlaceInput => ({
  country,
  regionId: DEFAULT_REGION_ID[country],
});

/** 나라를 골랐을 때의 출생지 — 지역 목록이 있으면 대표 지역, 아니면 그 나라의 타임존. */
function placeForCountry(code: string): BirthPlaceInput {
  return isRegionCountry(code)
    ? defaultPlace(code)
    : { country: code, timeZone: preferredTimeZone(code) };
}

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
  const hasRegions = "regionId" in place;

  const regions = useMemo(() => (hasRegions ? getRegions(place.country) : []), [hasRegions, place.country]);
  const zones = useMemo(() => (hasRegions ? [] : countryTimeZones(place.country)), [hasRegions, place.country]);
  const query = q.trim().toLowerCase();
  const filtered = regions.filter((r) => regionLabel(r, locale).toLowerCase().includes(query));

  const selectedId = hasRegions ? place.regionId : null;
  const isDefault = hasRegions && place.regionId === DEFAULT_REGION_ID[place.country];

  return (
    <div>
      <StepHeading
        title="어디서 태어났나요?"
        sub="출생지 시간대와 경도로 시(時)를 보정해요."
        gap="mb-5 md:mb-6"
      />

      <CountryCombobox
        value={place.country}
        onChange={(code) => update({ birthPlace: placeForCountry(code) })}
        locale={locale}
        className="mb-3"
      />

      {hasRegions ? (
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
      ) : (
        <>
          {zones.length > 1 ? (
            <TimeZoneSelect
              options={zones}
              value={place.timeZone}
              onChange={(timeZone) => update({ birthPlace: { country: place.country, timeZone } })}
            />
          ) : (
            // 단일 타임존 나라는 IANA 이름을 보이지 않는다 — 패키지(zone1970.tab)가 1970년 이후
            // 규칙이 같은 나라에 다른 나라의 존 이름을 주기 때문(덴마크 → Europe/Berlin). 계산은 같다.
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] text-slate-700">
              이 나라의 시간대로 계산해요.
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500">
            경도 보정 없이 시계 시각으로 시(時)를 봐요.
          </p>
        </>
      )}
    </div>
  );
}
