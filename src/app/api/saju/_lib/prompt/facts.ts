// SajuAnalysis(계산값) → LLM 이 읽을 [사실] 블록.
//
// ⚠️ 캐시 경계가 곧 프롬프트 경계다.
//   섹션은 chartKey(4기둥+성별)로만 캐시된다.
//   여기에 이름·생년월일·시각을 한 글자라도 넣으면 그 서술이 같은 원국을 가진
//   **다른 사람에게 그대로 재사용된다**. 필드를 추가할 때 "이 값이 chartKey 안에 있나"를
//   먼저 확인하라. (key.ts:chartKey / types.ts:InterpretationGenerator 주석 참고)

import type { PillarPosition, SajuAnalysis } from "@/lib/saju-core";
import { STEMS, type Element } from "@/lib/saju-core/data/stems";
import type { TenGod, TenGodGroup } from "@/lib/saju-core/data/relations";
import type { Locale } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";
import {
  branchName,
  elementName,
  genderName,
  pillarName,
  stemName,
  strengthName,
  tenGodGroupName,
  tenGodName,
  yinYangName,
} from "@/i18n/messages/saju";

const ELEMENT_ORDER: Element[] = ["목", "화", "토", "금", "수"];

const TEN_GOD_ORDER: TenGod[] = [
  "비견", "겁재", "식신", "상관", "편재",
  "정재", "편관", "정관", "편인", "정인",
];

const GROUP_ORDER: TenGodGroup[] = ["비겁", "식상", "재성", "관성", "인성"];

/** 소수점이 붙는 가중 점수만 한 자리로 줄인다 (5 → "5", 2.5 → "2.5"). */
const num = (n: number): string => String(Math.round(n * 10) / 10);

/**
 * ko 사실 블록의 자리 이름. common.terms.pillars 는 화면 표기(연주)를 쓰는데, 이 블록은
 * 처음부터 "년주" 였고 ko 프롬프트는 글자 하나 안 바뀌어야 한다(스펙 §5) — ko 만 여기서 읽는다.
 */
const KO_POSITION_LABEL: Record<PillarPosition, string> = {
  year: "년주",
  month: "월주",
  day: "일주",
  hour: "시주",
};

const join = (parts: string[]): string => parts.join(" · ");

export interface ChartFactsOptions {
  /** 헤더의 이름표. 기본 "원국" — 지시문 쪽 라벨이라 언어와 무관하게 한국어다 */
  label?: string;
  /**
   * 간지·명리 용어의 표기 언어(스펙 §5). ko 는 글자 하나 안 바뀐다. 줄 머리 라벨과
   * 범주값은 한국어 그대로고, **사전에 있는 용어만** 그 언어 표기로 나간다 — 모델이
   * 사실 블록에서 읽는 글자와 문체 블록의 금지 목록이 같은 한 벌이어야 한다.
   */
  locale?: Locale;
}

/**
 * 섹션 프롬프트에 실리는 사실 블록.
 * chartKey 안에 있는 값 = 4기둥 · 성별 과 거기서 순수하게 파생되는 것만 담는다.
 *
 * label 은 헤더에 붙는 이름표다. 기본값 "원국" 은 리포트 파이프라인의 출력을
 * 그대로 유지하고, 궁합 쪽(matches/_lib/prompt/facts.ts)은 "나"/"상대" 를 넘겨
 * 한 사람 몫의 사실 블록을 두 번 재사용한다. 둘째 인자는 문자열(label)로도 받는다 —
 * 옛 호출자 호환이다.
 */
export function chartFacts(analysis: SajuAnalysis, opts: string | ChartFactsOptions = {}): string {
  const { label = "원국", locale = "ko" } = typeof opts === "string" ? { label: opts } : opts;
  const T = common(locale).terms;
  const { chart, elements, tenGods, strength, yongsin } = analysis;
  const dm = STEMS[chart.dayMaster];

  const tenGodAt = (position: PillarPosition, kind: "stem" | "branch") =>
    tenGods.cells.find((c) => c.position === position && c.kind === kind)?.tenGod;
  const god = (g: TenGod | null | undefined) => (g ? tenGodName(locale, g) : "-");
  const positionLabel = (p: PillarPosition) => (locale === "ko" ? KO_POSITION_LABEL[p] : T.pillars[p]);
  const el = (e: Element) => elementName(locale, e);

  const lines: string[] = [
    `[사실 · ${label}]`,
    `${T.dayMaster}: ${stemName(locale, chart.dayMaster)} (${el(dm.element)}·${yinYangName(locale, dm.yinYang)})`,
    `성별: ${genderName(locale, chart.gender)}`,
  ];

  for (const position of ["year", "month", "day", "hour"] as const) {
    const pillar = chart[position];
    if (!pillar) {
      // 빈 자리를 알려 주지 않으면 LLM 이 시주가 있는 것처럼 지어낸다.
      // (타입상 null 이 될 수 있는 자리는 시주뿐이다)
      lines.push(
        `${positionLabel(position)}: 없음 (출생 시간 미입력 — 이 자리를 짐작해서 채우지 마라)`,
      );
      continue;
    }
    const stemGod = position === "day" ? `${T.dayMaster}(我)` : god(tenGodAt(position, "stem"));
    const branchGod = god(tenGodAt(position, "branch"));
    // ko 는 "경오(庚午)" 처럼 한글 뒤에 한자를 붙이던 기존 표기 그대로다. 다른 언어는
    // pillarName 이 이미 한자(en 은 핀인 병기)라 괄호를 겹치지 않는다.
    const ganji =
      locale === "ko" ? `${pillar.korean}(${pillar.hanja})` : pillarName(locale, pillar);
    lines.push(
      `${positionLabel(position)} ${ganji}` +
        ` — ${T.stems} ${stemName(locale, pillar.stem)} ${stemGod} · ${T.branches} ${branchName(locale, pillar.branch)} ${branchGod}`,
    );
  }

  lines.push(
    `${T.fiveElements} 분포: ${join(ELEMENT_ORDER.map((e) => `${el(e)} ${elements.counts[e]}`))}` +
      ` (총 ${elements.total}자)`,
  );

  const present = TEN_GOD_ORDER.filter((g) => tenGods.distribution[g] > 0);
  const absent = TEN_GOD_ORDER.filter((g) => tenGods.distribution[g] === 0);
  lines.push(
    `${T.tenGods} 분포: ${join(present.map((g) => `${tenGodName(locale, g)} ${tenGods.distribution[g]}`))}`,
  );
  if (absent.length > 0) {
    lines.push(`${T.chart}에 없는 ${T.tenGods}: ${join(absent.map((g) => tenGodName(locale, g)))}`);
  }

  lines.push(
    `세력 점수(자리 가중): ${join(GROUP_ORDER.map((g) => `${tenGodGroupName(locale, g)} ${num(strength.groupScores[g])}`))}`,
    `신강약: ${strengthName(locale, strength.level)} (${T.dayMaster}을 돕는 힘의 비율 ${strength.ratio.toFixed(2)})`,
    // reason 은 억부 판정의 내부 사유라 "신강약" 줄과 표현이 어긋날 수 있다
    // (yongsin.ts 는 0.5 를 경계로 보고, strength.ts 는 0.45/0.55 로 중화를 둔다).
    // 그대로 이어 붙이면 LLM 이 모순으로 읽으므로 라벨을 달아 사유임을 못박는다.
    // 사유 문장은 엔진이 한국어로 적는다 — 그 안의 용어만 swapTerms 로 바꿔 준다.
    `${T.yongsin}: ${el(yongsin.yongsin)} · ${T.huisin}: ${el(yongsin.huisin)} (선택 사유: ${swapTerms(locale, yongsin.reason)})`,
  );

  return lines.join("\n");
}

/**
 * 엔진이 한국어로 적어 둔 짧은 사유 문장("신약·재성 과다 → 비겁으로 부조") 안의 용어만
 * 그 언어 표기로 바꾼다. ko 는 항등이다. 오행 한 글자는 바꾸지 않는다 — "금방" 같은
 * 일상어와 구분할 수 없다(consultations/terms.ts 와 같은 이유).
 */
export function swapTerms(locale: Locale, text: string): string {
  if (locale === "ko") return text;
  let out = text;
  for (const g of GROUP_ORDER) out = out.replaceAll(g, tenGodGroupName(locale, g));
  for (const g of TEN_GOD_ORDER) out = out.replaceAll(g, tenGodName(locale, g));
  for (const s of ["신강", "신약", "중화"] as const) out = out.replaceAll(s, strengthName(locale, s));
  return out;
}
