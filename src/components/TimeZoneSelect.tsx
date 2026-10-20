"use client";

import { useMemo } from "react";

/**
 * 브라우저의 타임존. 서버 렌더·실패 시 "UTC".
 * 값을 "보여 주는" 게 아니라 기본 선택값으로만 쓴다 — Intl 로 화면 문자열을 만들지 않는다는
 * 원칙에 걸리지 않는다. 서버는 이 값을 목록 대조가 아니라 해석 가능 여부로 검증한다.
 */
export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function supportedTimeZones(): string[] {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return ["UTC"];
  }
}

interface Props {
  value: string;
  onChange: (tz: string) => void;
  id?: string;
  className?: string;
}

/**
 * "그 외" 국가의 타임존 선택. 옵션은 브라우저가 아는 IANA 목록이다.
 * value 가 목록에 없으면(옛 별칭 등) 맨 위에 그 값을 하나 더 보여 선택이 비지 않게 한다.
 */
export function TimeZoneSelect({ value, onChange, id, className = "" }: Props) {
  const zones = useMemo(() => supportedTimeZones(), []);
  const options = zones.includes(value) ? zones : [value, ...zones];

  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="타임존"
      className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-900 outline-none focus:border-accent ${className}`}
    >
      {options.map((tz) => (
        <option key={tz} value={tz}>
          {tz}
        </option>
      ))}
    </select>
  );
}
