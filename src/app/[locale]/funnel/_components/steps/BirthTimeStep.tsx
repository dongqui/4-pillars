"use client";

import { useState } from "react";
import { PickerSheet } from "@/components/wheel-picker/PickerSheet";
import { WheelPicker } from "@/components/wheel-picker/WheelPicker";
import { range } from "@/components/wheel-picker/model";
import { useLocale } from "@/i18n/client";
import { formatTime } from "@/i18n/format";
import { t as common } from "@/i18n/messages/common";
import { t } from "@/i18n/messages/funnel";
import { useFunnel, type FunnelData } from "../../_context/FunnelContext";
import { StepHeading } from "../StepHeading";
import { PickerField } from "../PickerField";

const HOURS = range(0, 23);
/** 분은 1분 단위다 — 시안은 5분 눈금이었지만 실제 출생 시각은 그렇게 떨어지지 않는다. */
const MINUTES = range(0, 59);

type Time = NonNullable<FunnelData["time"]>;

/** 처음 여는 휠의 시작 위치. */
const DEFAULT_DRAFT: Time = { h: 12, m: 0 };

export function BirthTimeStep() {
  const { data, update } = useFunnel();
  const locale = useLocale();
  const m = t(locale).time;
  const time = data.time;
  const [draft, setDraft] = useState<Time | null>(null);

  function open() {
    // "몰라요"가 켜진 채로 칸을 누르면 다시 입력하려는 것이다 — 시안의 openPicker 와 같다.
    if (!data.timeKnown) update({ timeKnown: true });
    setDraft(time ?? DEFAULT_DRAFT);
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

      <PickerField
        value={data.timeKnown ? (time ? formatTime(locale, time) : null) : common(locale).unknownTime}
        placeholder={m.placeholder}
        icon="🕓"
        aria-label={m.aria}
        muted={!data.timeKnown}
        onClick={open}
      />

      <button
        type="button"
        onClick={() => update({ timeKnown: !data.timeKnown })}
        aria-pressed={!data.timeKnown}
        className={`mt-3.5 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all md:mt-4 md:rounded-[13px] md:px-[18px] md:py-4 ${
          data.timeKnown
            ? "border border-slate-200 bg-white text-slate-500"
            : "border-2 border-accent bg-accent-50 text-accent"
        }`}
      >
        <span className="text-[15px] md:text-base">{data.timeKnown ? "○" : "●"}</span>
        {m.dontKnow}
      </button>

      {/* 열 값은 함수형으로 갱신한다 — 두 열을 연달아 굴리면 스크롤 확정 타이머가
          같은 틱에 몰려 오고, 닫힌 초안을 쓰면 나중 열이 앞 열의 값을 되돌린다. */}
      {draft && (
        <PickerSheet
          title={m.sheetTitle}
          onCancel={() => setDraft(null)}
          onConfirm={() => {
            update({ time: draft, timeKnown: true });
            setDraft(null);
          }}
        >
          <WheelPicker
            columns={[
              {
                id: "h",
                label: m.wheel.hour.label,
                values: HOURS,
                value: draft.h,
                format: m.wheel.hour.format,
                onChange: (h) => setDraft((p) => p && { ...p, h }),
              },
              {
                id: "min",
                label: m.wheel.minute.label,
                values: MINUTES,
                value: draft.m,
                format: m.wheel.minute.format,
                onChange: (mi) => setDraft((p) => p && { ...p, m: mi }),
              },
            ]}
          />
        </PickerSheet>
      )}
    </div>
  );
}
