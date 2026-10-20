"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Locale } from "@/i18n/locales";
import { countryLabel, listCountries } from "@/lib/countries";

interface Props {
  /** ISO alpha-2 */
  value: string;
  onChange: (code: string) => void;
  locale: Locale;
  className?: string;
}

/**
 * 태어난 나라 — 전 세계 국가를 검색해 고르는 콤보박스. 퍼널 출생지 단계와 궁합
 * "새로 입력" 폼이 같이 쓴다.
 *
 * 닫힌 상태는 선택한 나라 이름이 적힌 버튼. 열면 검색 인풋(자동 포커스)과 목록이 나오고,
 * 검색은 화면 라벨·영어 이름·코드에 걸린다. 고르면 닫힌다. 문구는 한국어 — P3 가 번역한다.
 */
export function CountryCombobox({ value, onChange, locale, className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const countries = useMemo(() => listCountries(), []);
  const query = q.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      query === ""
        ? countries
        : countries.filter(
            (c) =>
              countryLabel(c.code, locale).toLowerCase().includes(query) ||
              c.en.toLowerCase().includes(query) ||
              c.code.toLowerCase() === query,
          ),
    [countries, locale, query],
  );

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // 바깥을 누르면 닫는다 — 폼 안에서 열린 채로 다른 칸을 가리지 않게.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const pick = (code: string) => {
    onChange(code);
    setQ("");
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-label="태어난 나라"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-[15px] text-slate-900 outline-none focus:border-accent"
      >
        <span>{countryLabel(value, locale)}</span>
        <span aria-hidden className="text-slate-400">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-20 mt-1 rounded-[14px] border border-slate-200 bg-white p-2 shadow-lg">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key === "Enter" && filtered[0]) {
                e.preventDefault();
                pick(filtered[0].code);
              }
            }}
            placeholder="나라 검색"
            aria-label="나라 검색"
            aria-controls={listId}
            className="mb-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[15px] outline-none placeholder:text-slate-300 focus:border-accent"
          />
          <ul
            id={listId}
            role="listbox"
            aria-label="나라 목록"
            className="max-h-[220px] overflow-y-auto divide-y divide-slate-100"
          >
            {filtered.map((c) => {
              const selected = c.code === value;
              return (
                <li key={c.code} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => pick(c.code)}
                    className={`w-full cursor-pointer px-3 py-2.5 text-left text-[15px] transition-colors ${
                      selected ? "bg-accent-50 font-semibold text-accent" : "text-slate-700"
                    }`}
                  >
                    {countryLabel(c.code, locale)}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-3 py-2.5 text-sm text-slate-400">검색 결과가 없어요</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
