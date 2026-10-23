import { z } from "zod";
import { ko as reportKo } from "@/i18n/messages/report/ko";

/**
 * 축이 고정된 섹션(선택과 결정 · 일하는 방식)의 축 정의.
 *
 * 라벨 문자열의 소유자는 report 사전 하나다(스펙 §3.4) — 프롬프트 지시문(axisPromptLines)은
 * 여기 ko 를 읽고, 화면(DecisionsSection·WorkStyleSection)은 그 언어의 `t(locale).axes` 를
 * 읽는다. 둘이 같은 객체에서 나오므로 갈라질 수 없다. 지시문이 ko 인 이유는 결정 B 다 —
 * 지시문은 한국어 공통, 모델은 문체 블록의 언어로 쓴다.
 *
 * 축을 고정하는 이유: 사람마다 축이 달라지면 "다른 사람과 비교되는 골격" 이라는
 * 이 섹션의 강점이 사라진다.
 */
export type DecisionAxis = "deciding" | "venturing" | "unsure" | "afterDeciding";
export type WorkAxis = "starting" | "progressing" | "collaborating" | "troubled" | "performing";

// 타입을 여기 명시하는 이유: 사전(report/ko.ts)이 SectionKey 를 쓰고 SectionKey 는 레지스트리에서,
// 레지스트리는 이 파일에서 나와 추론에 맡기면 타입이 자기 자신을 참조한다(TS7022). 키를 적어 주면
// 고리가 끊기고 axisSchema 가 필드명을 그대로 살린다.
export const DECISION_AXES: Record<DecisionAxis, string> = reportKo.axes.decisions;
export const WORK_AXES: Record<WorkAxis, string> = reportKo.axes.workStyle;

export type AxisMap = Record<string, string>;

/**
 * 축 개수를 세는 한국어 수관형사. 지시문의 "네 국면"·"다섯 칸" 을 손으로 적지 않고
 * 축 맵에서 뽑기 위한 표다 — 축을 하나 더하면 지시문의 수가 저절로 따라온다.
 *
 * 한국어 수사는 규칙적이지 않아 숫자에서 만들어낼 수 없어 표로 둔다. 실제로 쓰이는
 * 개수(현재 넷·다섯) 언저리만 담고, 벗어나면 던진다 — "네" 대신 "4" 로 조용히 물러서면
 * 시스템 프롬프트의 "숫자를 쓰지 마라" 를 지시문 자신이 어기게 되는데,
 * registry.test.ts 의 숫자 금지 검사는 example 만 보므로 아무도 못 잡는다.
 */
const AXIS_COUNT_WORDS: Record<number, string> = {
  2: "두",
  3: "세",
  4: "네",
  5: "다섯",
  6: "여섯",
};

export function axisCountWord(axes: AxisMap): string {
  const count = Object.keys(axes).length;
  const word = AXIS_COUNT_WORDS[count];
  if (!word) {
    throw new Error(
      `축 ${count}개를 가리킬 한국어 수관형사가 없다 — axes.ts 의 AXIS_COUNT_WORDS 에 추가하라`,
    );
  }
  return word;
}

/**
 * 축 맵 → 모든 축이 정확히 한 번씩 있는 문자열 객체 스키마.
 *
 * 배열 + z.enum(라벨) 로 두면 LLM 이 같은 축을 두 번 쓰거나 하나를 빠뜨려도
 * 스키마를 통과한다. 객체는 통과하지 못한다.
 *
 * ⚠️ 반환 타입을 z.ZodType 으로 넓혀 적지 마라. SectionContent 가
 * z.infer<SECTIONS[K]["schema"]> 로 나오므로, 넓히는 순간 화면이 받는 타입이
 * unknown 이 되어 필드를 못 읽는다. 추론에 맡겨 축 키를 살려 둔다.
 */
export function axisSchema<T extends AxisMap>(axes: T) {
  const shape = Object.fromEntries(
    Object.keys(axes).map((k) => [k, z.string().min(1)]),
  ) as { [K in keyof T]: z.ZodString };
  return z.object(shape).strict();
}

/** 축 맵 + 내용 → 화면이 그리는 행. 선언 순서를 지킨다. */
export function axisRows<T extends AxisMap>(
  axes: T,
  content: Record<keyof T, string>,
): { label: string; body: string }[] {
  return Object.entries(axes).map(([key, label]) => ({
    label,
    body: content[key as keyof T],
  }));
}

/**
 * 축별 지시문 줄. 키를 함께 적는 이유: LLM 이 채워야 하는 것은 라벨이 아니라
 * 스키마의 필드명이라, 둘을 나란히 보여줘야 어느 칸에 무엇을 쓸지 헷갈리지 않는다.
 */
export function axisPromptLines<T extends AxisMap>(
  axes: T,
  hints: Record<keyof T, string>,
): string[] {
  return Object.entries(axes).map(
    ([key, label]) => `- ${key}(${label}): ${hints[key as keyof T]}`,
  );
}
