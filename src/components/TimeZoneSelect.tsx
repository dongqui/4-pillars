"use client";

import { countryTimeZones, defaultTimeZone } from "@/lib/countries";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/country";

/**
 * 브라우저의 타임존. 서버 렌더·실패 시 null.
 * 값을 "보여 주는" 게 아니라 기본 선택값을 고르는 데만 쓴다 — Intl 로 화면 문자열을
 * 만들지 않는다는 원칙에 걸리지 않는다.
 */
export function browserTimeZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

/**
 * 나라를 골랐을 때 미리 선택할 타임존. 브라우저 타임존이 그 나라 목록에 있으면 그것
 * (사용자가 태어난 곳에서 쓰고 있을 가능성이 가장 크다), 아니면 나라의 대표 타임존.
 * 모르는 코드면 "UTC" — 스키마가 어차피 거부하므로 화면이 비지만 않게.
 */
export function preferredTimeZone(countryCode: string): string {
  const zones = countryTimeZones(countryCode);
  const mine = browserTimeZone();
  if (mine && zones.includes(mine)) return mine;
  return defaultTimeZone(countryCode) ?? "UTC";
}

interface Props {
  /** 보여 줄 타임존 목록 — 보통 countryTimeZones(code) */
  options: string[];
  value: string;
  onChange: (tz: string) => void;
  id?: string;
  className?: string;
}

/** 타임존이 여럿인 나라의 타임존 선택. 옵션은 호출자가 그 나라 목록으로 준다. */
export function TimeZoneSelect({ options, value, onChange, id, className = "" }: Props) {
  const locale = useLocale();
  const list = options.includes(value) ? options : [value, ...options];

  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={t(locale).timeZoneAria}
      className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-900 outline-none focus:border-accent ${className}`}
    >
      {list.map((tz) => (
        <option key={tz} value={tz}>
          {tz}
        </option>
      ))}
    </select>
  );
}
