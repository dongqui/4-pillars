// 섹션 하나에 대한 LLM 요청을 조립한다. 흐름 프롬프트를 만드는 유일한 자리다.

import { FLOW_SECTIONS, flowLlmInputSchema, type FlowSectionKey } from "../sections";
import { flowFacts, type FlowContext } from "./facts";
import { flowSystemPrompt, SECTION_TOOL_NAME } from "./system";
import { outputLanguageBlock } from "@/app/api/saju/_lib/prompt/style";

// flowFacts/MonthFacts/YearFacts 는 여기서 재수출하지 않는다 — 이 파일 밖에서
// "./facts" 를 거치지 않고 쓰는 곳이 없다(생성기·화면은 FlowContext/buildFlowContext
// 만 필요로 한다). 쓰지 않는 이름을 배럴에 얹으면 실제 소비처 파악이 흐려진다.
export { buildFlowContext, type FlowContext } from "./facts";
export { flowSystemPrompt, SECTION_TOOL_NAME } from "./system";

export interface FlowSectionRequest {
  key: FlowSectionKey;
  system: string;
  user: string;
  toolName: string;
  inputSchema: Record<string, unknown>;
}

export function buildFlowSectionRequest(
  ctx: FlowContext,
  key: FlowSectionKey,
): FlowSectionRequest {
  const spec = FLOW_SECTIONS[key];

  const user = [
    flowFacts(ctx),
    "",
    `[요청 · ${key}]`,
    spec.prompt,
    "",
    "[문체 예시] 아래는 톤과 길이를 보여주는 예시일 뿐이다. 내용을 가져다 쓰지 말고,",
    "위 [사실] 블록에서 나온 이야기로 새로 써라.",
    spec.example[ctx.locale],
    // ko 는 빈 문자열이라 붙지 않는다 — ko 요청은 글자 하나 안 바뀐다.
    ...(outputLanguageBlock(ctx.locale) ? ["", outputLanguageBlock(ctx.locale)] : []),
  ].join("\n");

  return {
    key,
    system: flowSystemPrompt(ctx.locale),
    user,
    toolName: SECTION_TOOL_NAME,
    inputSchema: flowLlmInputSchema(key, ctx.locale),
  };
}
