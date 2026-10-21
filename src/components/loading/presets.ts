import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/loading";

export type LoadingStep = { label: string; sub: string };
export type LoadingPreset = {
  title: string;
  note: string;
  expectedMs: number;
  steps: LoadingStep[];
};
export type LoadingPresetKey = "report" | "match" | "flow" | "consult";

/** 문구가 아닌 것만 여기 남는다. 문구는 i18n/messages/loading. */
const EXPECTED_MS: Record<LoadingPresetKey, number> = {
  report: 40_000,
  match: 30_000,
  flow: 30_000,
  consult: 12_000,
};

export function loadingPresets(locale: Locale): Record<LoadingPresetKey, LoadingPreset> {
  const m = t(locale);
  return {
    report: {
      title: m.presets.report.title,
      note: m.firstTime,
      expectedMs: EXPECTED_MS.report,
      steps: [...m.presets.report.steps, m.wrapUp],
    },
    match: {
      title: m.presets.match.title,
      note: m.firstTime,
      expectedMs: EXPECTED_MS.match,
      steps: [...m.presets.match.steps, m.wrapUp],
    },
    flow: {
      title: m.presets.flow.title,
      note: m.firstTime,
      expectedMs: EXPECTED_MS.flow,
      steps: [...m.presets.flow.steps, m.wrapUp],
    },
    consult: {
      title: m.presets.consult.title,
      note: m.presets.consult.note,
      expectedMs: EXPECTED_MS.consult,
      steps: [...m.presets.consult.steps],
    },
  };
}

export function loadingTips(locale: Locale): readonly string[] {
  return t(locale).tips;
}
