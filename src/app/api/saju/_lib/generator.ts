// 실제 LLM 생성기를 환경변수에서 조립한다. route.ts 가 이걸 한 줄로 쓰고,
// 테스트는 이 모듈을 목으로 갈아끼워 네트워크 없이 라우트를 돈다.

import type { Locale } from "@/i18n/locales";
import { modelFor } from "@/lib/llm/models";
import { createDeepSeekTransport } from "./deepseek";
import { PromptedGenerator } from "./prompted";
import type { InterpretationGenerator } from "./types";

/**
 * 모델은 파이프라인 × 언어 표(src/lib/llm/models.ts)에서 읽는다. 어느 모델을 왜 쓰는지,
 * 바꿀 때 무엇을 함께 봐야 하는지는 그 표의 주석에 있다.
 */
export function createGenerator(
  env: Record<string, string | undefined> = process.env,
  locale: Locale = "ko",
): InterpretationGenerator {
  const apiKey = env.DEEP_SEEK_API_KEY;
  // stub 으로 조용히 물러서지 않는다 — 자리표시자 문구가 그대로 사용자에게 나간다.
  if (!apiKey) {
    throw new Error("DEEP_SEEK_API_KEY 가 설정되지 않았습니다");
  }
  const model = modelFor("report", locale);
  return new PromptedGenerator(model, createDeepSeekTransport({ apiKey, model }));
}
