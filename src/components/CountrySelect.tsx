"use client";

import { COUNTRIES, type Country } from "@/lib/regions";
import { SegmentedControl } from "./SegmentedControl";

/** 문구는 한국어 — P3 가 번역한다. */
const LABEL: Record<Country, string> = {
  KR: "한국",
  JP: "일본",
  US: "미국",
  CN: "중국",
  OTHER: "그 외",
};

interface Props {
  value: Country;
  onChange: (c: Country) => void;
  className?: string;
}

/** 태어난 나라 한 줄. 퍼널 출생지 단계와 궁합 "새로 입력" 폼이 같이 쓴다. */
export function CountrySelect({ value, onChange, className }: Props) {
  return (
    <SegmentedControl<Country>
      options={COUNTRIES.map((c) => ({ value: c, label: LABEL[c] }))}
      value={value}
      onChange={onChange}
      className={className}
    />
  );
}
