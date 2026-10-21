"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Toggle } from "@/components/Toggle";
import { PickerSheet } from "@/components/wheel-picker/PickerSheet";
import { WheelPicker } from "@/components/wheel-picker/WheelPicker";
import { range } from "@/components/wheel-picker/model";
import { useLocale } from "@/i18n/client";
import { formatDate } from "@/i18n/format";
import { t } from "@/i18n/messages/funnel";
import { hasLeapMonth } from "@/lib/saju-core";
import { useFunnel, type Calendar, type FunnelData } from "../../_context/FunnelContext";
import { clampDay, daysInMonth } from "../../_lib/date";
import { StepHeading } from "../StepHeading";
import { PickerField } from "../PickerField";

const MIN_YEAR = 1930;
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = range(MIN_YEAR, CURRENT_YEAR);
const MONTHS = range(1, 12);

type Birth = NonNullable<FunnelData["birth"]>;

/** 처음 여는 휠의 시작 위치. 값이 아니라 굴리기 시작할 자리일 뿐이다. */
const DEFAULT_DRAFT: Birth = { y: 1995, m: 1, d: 1 };

export function BirthDateStep() {
  const { data, update } = useFunnel();
  const locale = useLocale();
  const m = t(locale).birth;
  const birth = data.birth;
  // 시트 안의 초안. null 이면 닫힌 것이다. "확인"에서만 컨텍스트로 간다.
  const [draft, setDraft] = useState<Birth | null>(null);

  function applyBirth(next: Birth | null) {
    const patch: Partial<FunnelData> = { birth: next };
    if (!next || (data.calendar === "lunar" && !hasLeapMonth(next.y, next.m))) {
      patch.isLeapMonth = false;
    }
    update(patch);
  }

  return (
    <div>
      <StepHeading
        title={
          <>
            {m.title1}
            <br className="md:hidden" /> {m.title2}
          </>
        }
        sub={m.sub}
        gap="mb-7 md:mb-8"
      />
      <SegmentedControl<Calendar>
        options={[
          { value: "solar", label: m.solar },
          { value: "lunar", label: m.lunar },
        ]}
        value={data.calendar}
        onChange={(calendar) =>
          update({
            calendar,
            ...(calendar === "solar" ? { isLeapMonth: false } : {}),
          })
        }
        className="mb-[18px] md:mb-5 md:max-w-[240px]"
      />
      {data.calendar === "lunar" && (
        <p className="-mt-2 mb-4 text-xs text-slate-500">{m.lunarNote}</p>
      )}
      <PickerField
        value={birth ? formatDate(locale, birth) : null}
        placeholder={m.placeholder}
        icon="📅"
        aria-label={m.aria}
        onClick={() => setDraft(birth ?? DEFAULT_DRAFT)}
      />

      {data.calendar === "lunar" && birth && hasLeapMonth(birth.y, birth.m) && (
        <div className="mt-4 flex items-center justify-between rounded-[14px] border border-slate-200 bg-slate-50 px-4 py-3.5 md:mt-5 md:rounded-[15px] md:px-[18px] md:py-4">
          <span>
            <span className="block text-sm font-semibold text-slate-700">{m.leap}</span>
            <span className="mt-0.5 block text-xs text-slate-400 md:text-[12.5px]">
              {m.leapHint(birth.m)}
            </span>
          </span>
          <Toggle
            checked={data.isLeapMonth}
            onChange={(v) => update({ isLeapMonth: v })}
            label={m.leap}
          />
        </div>
      )}

      {/* 열 값은 함수형으로 갱신한다 — 두 열을 연달아 굴리면 스크롤 확정 타이머가
          같은 틱에 몰려 오고, 닫힌 초안을 쓰면 나중 열이 앞 열의 값을 되돌린다. */}
      {draft && (
        <PickerSheet
          title={m.sheetTitle}
          onCancel={() => setDraft(null)}
          onConfirm={() => {
            applyBirth(draft);
            setDraft(null);
          }}
        >
          <WheelPicker
            columns={[
              {
                id: "y",
                label: m.wheel.year.label,
                values: YEARS,
                value: draft.y,
                format: m.wheel.year.format,
                onChange: (y) => setDraft((p) => p && { y, m: p.m, d: clampDay(y, p.m, p.d) }),
              },
              {
                id: "m",
                label: m.wheel.month.label,
                values: MONTHS,
                value: draft.m,
                format: m.wheel.month.format,
                onChange: (mo) => setDraft((p) => p && { y: p.y, m: mo, d: clampDay(p.y, mo, p.d) }),
              },
              {
                id: "d",
                label: m.wheel.day.label,
                values: range(1, daysInMonth(draft.y, draft.m)),
                value: draft.d,
                format: m.wheel.day.format,
                onChange: (d) => setDraft((p) => p && { ...p, d }),
              },
            ]}
          />
        </PickerSheet>
      )}
    </div>
  );
}
