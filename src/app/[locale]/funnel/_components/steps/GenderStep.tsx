"use client";

import { OptionCard } from "@/components/OptionCard";
import { useFunnel } from "../../_context/FunnelContext";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/funnel";
import { StepHeading } from "../StepHeading";

export function GenderStep() {
  const { data, update } = useFunnel();
  const m = t(useLocale()).gender;
  const name = data.name.trim();
  return (
    <div>
      <StepHeading
        title={
          <>
            {m.title1(name)}
            <br className="md:hidden" /> {m.title2}
          </>
        }
        sub={m.sub}
      />
      {/* 시안: 세로로 쌓인 전폭 카드, 왼쪽 정렬 */}
      <div className="flex flex-col gap-3" role="radiogroup" aria-label={m.aria}>
        <OptionCard
          selected={data.gender === "male"}
          onClick={() => update({ gender: "male" })}
          className="w-full text-left text-[17px] px-5 py-5"
        >
          {m.male}
        </OptionCard>
        <OptionCard
          selected={data.gender === "female"}
          onClick={() => update({ gender: "female" })}
          className="w-full text-left text-[17px] px-5 py-5"
        >
          {m.female}
        </OptionCard>
      </div>
    </div>
  );
}
