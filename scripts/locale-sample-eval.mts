// 언어별 샘플 생성 평가(스펙 §9).
//
//   npx tsx --env-file=.env.local scripts/locale-sample-eval.mts [ko|ja|en|zh ...] [--only report|match|flow|consult] [--out <md>]
//   npx tsx scripts/locale-sample-eval.mts --self-test      (글자 체계 검사기만, API 호출 없음)
//
// 고정 테스트 사주로 네 언어 × {리포트 overview·strengths·decisions, 궁합 verdict, 흐름 v2 1건,
// 상담 첫 턴 1건} 을 실제 모델로 생성해 (1) 스키마 통과, (2) 글자 체계, (3) 글자수와 그 언어
// 상한 대비 비율, (4) 가장 긴 제목, (5) 토큰·지연을 기록하고 본문 전체를 마크다운으로 남긴다.
// DB 에 쓰지 않는다 — store 를 부르지 않고 transport 만 만든다. API 키·URL 은 출력에 남기지 않는다.
// 품질 판정은 사람이 한다. 이 결과를 보고 src/lib/llm/models.ts 의 표와 LENGTH_SCALE 을 정한다.

import { writeFileSync } from "node:fs";
import { analyze, analyzeSynastry } from "@/lib/saju-core";
import { LOCALES, isLocale, type Locale } from "@/i18n/locales";
import { scaleMax, scaleTitle } from "@/i18n/length";
import { modelFor } from "@/lib/llm/models";
import { createDeepSeekTransport } from "@/app/api/saju/_lib/deepseek";
import { buildSectionRequest } from "@/app/api/saju/_lib/prompt";
import { parseSectionContent, type SectionKey } from "@/app/api/saju/_lib/sections/derive";
import { buildMatchSectionRequest } from "@/app/api/matches/_lib/prompt";
import { parseMatchSectionContent } from "@/app/api/matches/_lib/sections/derive";
import { flowMonths } from "@/app/api/flows/_lib/pivots";
import { buildFlowEvidence } from "@/app/api/flows/_lib/v2/facts";
import { buildFlowGenerationInput } from "@/app/api/flows/_lib/v2/input";
import { createFlowReportTransport, generateFlowReportV2 } from "@/app/api/flows/_lib/v2/generator";
import { v2Range } from "@/app/api/flows/_lib/v2/lengths";
import { yearRelationOf } from "@/lib/flows/context";
import { factsForProfile } from "@/lib/consultations/facts";
import { createDeepSeekChatTransport } from "@/lib/consultations/chat-transport";
import { runTurn } from "@/lib/consultations/turn";
import { TITLE_MAX_CHARS, BUBBLE_MAX_CHARS } from "@/lib/consultations/schema";
import type { ProfileRow } from "@/lib/profiles/store";
import { scriptCheck, stringLeaves } from "@/lib/llm/script-check";

// ---- 인자 ----
const argv = process.argv.slice(2);
const selfTest = argv.includes("--self-test");
const outIdx = argv.indexOf("--out");
const outPath = outIdx >= 0 ? argv[outIdx + 1] : "docs/superpowers/outputs/2026-10-24-llm-locale-samples.md";
const picked = argv.filter((a) => isLocale(a)) as Locale[];
const onlyIdx = argv.indexOf("--only");
/** --only report|match|flow|consult — 한 항목만 다시 돌릴 때(실패 재현·재시도율 측정). */
const only = onlyIdx >= 0 ? argv[onlyIdx + 1] : null;
const locales: Locale[] = picked.length > 0 ? picked : [...LOCALES];


// ---- 고정 사주 ----
// consult-opening-eval.mts 와 같은 사람(1993-04-17 14:30 여성 서울)과, outputs/2026-07-30-* 의
// 사람(1990-10-25 남성). 가상의 테스트 사주다 — 저장된 프로필을 쓰지 않는다.
function profile(): ProfileRow {
  return {
    id: "locale-eval", name: "테스트", kind: "saved", gender: "female",
    calendar: "solar", isLeapMonth: false,
    birth: { year: 1993, month: 4, day: 17 }, timeKnown: true,
    time: { hour: 14, minute: 30 },
    birthPlace: { country: "KR", regionId: "seoul", timeZone: "Asia/Seoul", longitude: 126.98 }, trueSolar: true,
    createdAt: "2026-09-25T00:00:00.000Z", isUnlocked: false, deletedAt: null,
  };
}
const SUBJECT = analyze({ year: 1993, month: 4, day: 17, hour: 14, minute: 30, gender: "female", calendar: "solar" });
const COUNTERPART = analyze({ year: 1990, month: 10, day: 25, hour: 15, minute: 20, gender: "male", calendar: "solar" });
const AT = new Date("2026-10-24T03:00:00.000Z");
const FLOW_YEAR = 2027;

const UTTERANCE: Record<Locale, string> = {
  ko: "저 사업해도 되나요?",
  ja: "私、事業を始めても大丈夫でしょうか？",
  en: "Is it a good idea for me to start a business?",
  zh: "我适合创业吗？",
};

// DeepSeek 요금(2026-09 기준, 캐시 미스). 자릿수만 맞으면 되는 값이다.
const USD_PER_1M_IN = 0.28;
const USD_PER_1M_OUT = 0.42;

interface Usage { prompt_tokens?: number; completion_tokens?: number; prompt_cache_hit_tokens?: number }
interface Row {
  locale: Locale;
  item: string;
  ok: boolean;
  note: string;
  script: string;
  longestTitle: { path: string; len: number; limit: number } | null;
  longestHeadline: { path: string; len: number; limit: number | null } | null;
  longestBody: { path: string; len: number } | null;
  ms: number;
  usage: Usage | null;
  output: unknown;
}

const fmtUsage = (u: Usage | null) =>
  u ? `in ${u.prompt_tokens ?? 0} (cache ${u.prompt_cache_hit_tokens ?? 0}) · out ${u.completion_tokens ?? 0}` : "-";

function cost(rows: Row[]): number {
  let usd = 0;
  for (const r of rows) {
    usd += ((r.usage?.prompt_tokens ?? 0) * USD_PER_1M_IN + (r.usage?.completion_tokens ?? 0) * USD_PER_1M_OUT) / 1_000_000;
  }
  return usd;
}

/** 글자 체계 검사에서 빼는 잎 — 스키마가 enum·ID 로 묶은 값이라 언어와 무관하다. */
const NON_TEXT = /(basisRefs|sourceKeys|focusDomain|monthIndex)/;

/**
 * 출력의 문자열 잎을 훑어 글자 체계·가장 긴 제목(title — 칩·카드 상한)·가장 긴 헤드라인·가장 긴
 * 본문을 잰다. 제목 상한은 TITLE_SCALE, 헤드라인 상한은 흐름 v2 에만 있다(리포트·궁합은 없음).
 */
function inspect(locale: Locale, output: unknown, titleLimit: number, headlineLimit: number | null) {
  const leaves = stringLeaves(output).filter((l) => !NON_TEXT.test(l.path));
  const bad = leaves.map((l) => ({ ...l, c: scriptCheck(locale, l.value) })).filter((l) => !l.c.ok);
  const script = bad.length === 0 ? "ok" : `${bad.length}곳 — ${bad[0].path}: ${bad[0].c.reason}`;
  const isTitle = (p: string) => /(^|\.)title$/.test(p);
  const isHeadline = (p: string) => /(^|\.)headline$/.test(p);
  const longest = (xs: typeof leaves) => xs.reduce<{ path: string; len: number } | null>((acc, l) => (!acc || [...l.value].length > acc.len ? { path: l.path, len: [...l.value].length } : acc), null);
  const lt = longest(leaves.filter((l) => isTitle(l.path)));
  const lh = longest(leaves.filter((l) => isHeadline(l.path)));
  return {
    script,
    longestTitle: lt ? { ...lt, limit: titleLimit } : null,
    longestHeadline: lh ? { ...lh, limit: headlineLimit } : null,
    longestBody: longest(leaves.filter((l) => !isTitle(l.path) && !isHeadline(l.path))),
  };
}

async function timed<T>(fn: () => Promise<T>): Promise<{ value: T; ms: number }> {
  const t0 = Date.now();
  const value = await fn();
  return { value, ms: Date.now() - t0 };
}

async function reportRows(locale: Locale, apiKey: string): Promise<Row[]> {
  const keys: SectionKey[] = ["overview", "strengths", "decisions"];
  let lastUsage: Usage | null = null;
  const transport = createDeepSeekTransport({
    apiKey, model: modelFor("report", locale), onUsage: (_k, u) => { lastUsage = u as Usage; },
  });
  const rows: Row[] = [];
  for (const key of keys) {
    lastUsage = null;
    try {
      const { value: raw, ms } = await timed(() => transport(buildSectionRequest(SUBJECT, key, locale)));
      const content = (raw as { content?: unknown })?.content;
      const parsed = parseSectionContent(key, content, locale);
      rows.push({
        locale, item: `report.${key}`, ok: parsed !== null,
        note: parsed === null ? "스키마 검증 실패" : "",
        ...inspect(locale, content, scaleTitle(locale, 20), null),
        ms, usage: lastUsage, output: content,
      });
    } catch (e) {
      rows.push({ locale, item: `report.${key}`, ok: false, note: e instanceof Error ? e.name : "error", script: "-", longestTitle: null, longestHeadline: null, longestBody: null, ms: 0, usage: lastUsage, output: null });
    }
  }
  return rows;
}

async function matchRow(locale: Locale, apiKey: string): Promise<Row> {
  let lastUsage: Usage | null = null;
  const transport = createDeepSeekTransport({
    apiKey, model: modelFor("match", locale), onUsage: (_k, u) => { lastUsage = u as Usage; },
  });
  const ctx = {
    subject: SUBJECT, counterpart: COUNTERPART, synastry: analyzeSynastry(SUBJECT, COUNTERPART),
    relation: { type: "lover" as const, subjectRole: null, counterpartRole: null }, locale,
  };
  try {
    const { value: raw, ms } = await timed(() => transport(buildMatchSectionRequest(ctx, "verdict")));
    const content = (raw as { content?: unknown })?.content;
    const parsed = parseMatchSectionContent("verdict", content, locale);
    return { locale, item: "match.verdict", ok: parsed !== null, note: parsed === null ? "스키마 검증 실패" : "", ...inspect(locale, content, scaleTitle(locale, 20), null), ms, usage: lastUsage, output: content };
  } catch (e) {
    return { locale, item: "match.verdict", ok: false, note: e instanceof Error ? e.name : "error", script: "-", longestTitle: null, longestHeadline: null, longestBody: null, ms: 0, usage: lastUsage, output: null };
  }
}

async function flowRow(locale: Locale): Promise<Row> {
  const months = flowMonths(SUBJECT, FLOW_YEAR);
  const evidence = buildFlowEvidence(SUBJECT, FLOW_YEAR, months, locale);
  const input = buildFlowGenerationInput({
    flowYear: FLOW_YEAR, relation: yearRelationOf(FLOW_YEAR, AT), evidence,
    snapshot: { career: "employed", relationship: "single", mainConcern: "overall", reference: "current_baseline", asOf: AT.toISOString() },
  });
  const inner = createFlowReportTransport(locale);
  // 운영 코드(condense)는 오류 이름만 남긴다 — 평가에서는 메시지 앞부분을 봐야 원인이 잡힌다.
  let lastError = "";
  const transport = {
    send: async (req: Parameters<typeof inner.send>[0]) => {
      try { return await inner.send(req); } catch (e) { lastError = e instanceof Error ? e.message.slice(0, 160) : String(e); throw e; }
    },
    takeUsage: inner.takeUsage,
  };
  const { value: r, ms } = await timed(() => generateFlowReportV2(input, transport, locale));
  const [, headlineMax] = v2Range(locale, "headline");
  if (!r.ok) {
    return { locale, item: "flow.v2", ok: false, note: `${r.code}: ${lastError || JSON.stringify(r.errors).slice(0, 200)}`, script: "-", longestTitle: null, longestHeadline: null, longestBody: null, ms, usage: (r.usage as Usage) ?? null, output: null };
  }
  return { locale, item: "flow.v2", ok: true, note: "", ...inspect(locale, r.report.sections, v2Range(locale, "closingTitle")[1], headlineMax), ms, usage: (r.usage as Usage) ?? null, output: r.report.sections };
}

async function consultRow(locale: Locale, apiKey: string): Promise<Row> {
  const facts = factsForProfile(profile(), AT, locale);
  if (!facts) throw new Error("테스트 사주를 계산하지 못했다");
  const transport = createDeepSeekChatTransport({ apiKey });
  try {
    const { value, ms } = await timed(() =>
      runTurn({ locale, facts, history: [], utterance: UTTERANCE[locale], remaining: 10, isLast: false, first: true }, { transport }),
    );
    const out = { title: value.reply.title, bubbles: value.reply.bubbles, basis: value.reply.basis, crisis: value.reply.crisis, asksUser: value.reply.asksUser };
    const ins = inspect(locale, { title: value.reply.title, bubbles: value.reply.bubbles }, scaleTitle(locale, TITLE_MAX_CHARS), null);
    const bubbleMax = scaleMax(locale, BUBBLE_MAX_CHARS);
    const over = value.reply.bubbles.filter((b) => [...b].length > bubbleMax).length;
    return {
      locale, item: "consult.first", ok: true, note: over > 0 ? `말풍선 ${over}개가 상한(${bubbleMax})을 넘음(파서는 안 막는다)` : "",
      ...ins, ms, usage: { prompt_tokens: value.usage.promptTokens, completion_tokens: value.usage.completionTokens }, output: out,
    };
  } catch (e) {
    return { locale, item: "consult.first", ok: false, note: e instanceof Error ? `${e.name}: ${e.message.slice(0, 120)}` : "error", script: "-", longestTitle: null, longestHeadline: null, longestBody: null, ms: 0, usage: null, output: null };
  }
}

async function main() {
  const apiKey = process.env.DEEP_SEEK_API_KEY;
  if (!apiKey) throw new Error("DEEP_SEEK_API_KEY 가 없습니다 — --env-file=.env.local 로 실행하세요");

  const t0 = Date.now();
  // 언어끼리는 병렬, 한 언어 안에서는 순서대로(한 언어의 결과를 읽기 쉽게).
  const perLocale = await Promise.all(
    locales.map(async (l) => {
      const rows: Row[] = [];
      if (!only || only === "report") rows.push(...(await reportRows(l, apiKey)));
      if (!only || only === "match") rows.push(await matchRow(l, apiKey));
      if (!only || only === "flow") rows.push(await flowRow(l));
      if (!only || only === "consult") rows.push(await consultRow(l, apiKey));
      return rows;
    }),
  );
  const rows = perLocale.flat();
  const totalMs = Date.now() - t0;

  const md: string[] = [];
  md.push(`# 언어별 샘플 생성 평가 — ${new Date().toISOString().slice(0, 10)}`, "");
  md.push(`- 모델: ${LOCALES.map((l) => `${l}=${modelFor("report", l)}`).join(", ")} (상담 ${modelFor("consult", "ko")})`);
  md.push(`- 테스트 사주: 1993-04-17 14:30 여성(서울) · 궁합 상대 1990-10-25 15:20 남성 · 흐름 ${FLOW_YEAR} · 상담 발화 "사업해도 되나요" 류`);
  md.push(`- 총 소요 ${(totalMs / 1000).toFixed(1)}s (언어 병렬) · 추정 비용 $${cost(rows).toFixed(4)}`, "");
  md.push("> 볼 것: ① 그 언어로 처음 쓴 글처럼 읽히는가(번역투·한국 비유) ② 사주 용어·숫자·호칭이 없는가 ③ 제목이 칩에 들어갈 길이인가 ④ 흐름 v2 지연이 예산 안인가", "");
  md.push("## 요약", "");
  md.push("| 언어 | 항목 | 스키마 | 글자 체계 | 가장 긴 제목(상한) | 가장 긴 헤드라인(상한) | 가장 긴 본문 | 지연 | 토큰 | 비고 |", "|---|---|---|---|---|---|---|---|---|---|");
  for (const r of rows) {
    const lt = r.longestTitle ? `${r.longestTitle.len}/${r.longestTitle.limit} (${(r.longestTitle.len / r.longestTitle.limit).toFixed(2)})` : "-";
    const lh = r.longestHeadline ? `${r.longestHeadline.len}${r.longestHeadline.limit ? `/${r.longestHeadline.limit}` : ""}` : "-";
    const lb = r.longestBody ? `${r.longestBody.len}` : "-";
    md.push(`| ${r.locale} | ${r.item} | ${r.ok ? "통과" : "**실패**"} | ${r.script} | ${lt} | ${lh} | ${lb} | ${(r.ms / 1000).toFixed(1)}s | ${fmtUsage(r.usage)} | ${r.note} |`);
  }
  md.push("");
  for (const l of locales) {
    md.push(`## ${l}`, "");
    for (const r of rows.filter((x) => x.locale === l)) {
      md.push(`### ${r.item}`, "", `- 스키마: ${r.ok ? "통과" : "실패"} · 글자 체계: ${r.script} · ${(r.ms / 1000).toFixed(1)}s · ${fmtUsage(r.usage)}${r.note ? ` · ${r.note}` : ""}`, "");
      md.push("```json", JSON.stringify(r.output, null, 2), "```", "");
    }
  }
  writeFileSync(outPath, md.join("\n"), "utf8");

  // 터미널에는 요약만(ASCII 로 — Windows 터미널의 한글 깨짐 방지).
  const summary = rows.map((r) => ({ locale: r.locale, item: r.item, ok: r.ok, script: r.script === "ok", ms: r.ms, title: r.longestTitle ? `${r.longestTitle.len}/${r.longestTitle.limit}` : null }));
  console.log(JSON.stringify({ out: outPath, totalMs, usd: Number(cost(rows).toFixed(4)), summary }).replace(/[^\x20-\x7e]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")));
  if (rows.some((r) => !r.ok)) process.exitCode = 1;
}

// 진입점은 맨 아래 — 위의 const(고정 사주 등)가 초기화된 뒤에 돌아야 한다(TDZ).
if (selfTest) {
  const cases: [Locale, string, boolean][] = [
    ["ko", "겉으로는 차분하지만 기준이 선 사람이에요.", true],
    ["ja", "表向きは穏やかでも、自分の基準を持つ人です。", true],
    ["ja", "穏やかでも 기준이 있는 사람", false],
    ["zh", "表面沉稳，内里有自己的标准。", true],
    ["zh", "表面沉稳、です。", false],
    ["en", "Calm on the surface, with a firm inner standard.", true],
    ["en", "Calm on the surface — 日干 is strong.", false],
  ];
  const results = cases.map(([l, text, expect]) => ({ l, text, pass: scriptCheck(l, text).ok === expect }));
  console.log(JSON.stringify({ mode: "self-test", results }));
  if (results.some((r) => !r.pass)) process.exitCode = 1;
} else {
  await main();
}
