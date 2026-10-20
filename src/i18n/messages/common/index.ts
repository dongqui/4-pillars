import type { Locale } from "@/i18n/locales";
import { ko } from "./ko";
import { ja } from "./ja";
import { en } from "./en";
import { zh } from "./zh";

export type CommonMessages = typeof ko;

/**
 * 서버·클라이언트 컴포넌트가 이 모듈을 직접 import 해 `t(locale).title` 처럼 쓴다.
 * 컨텍스트로 사전을 내리지 않는다 — 클라이언트 번들에는 import 한 네임스페이스의
 * 네 언어 분량만 들어간다.
 */
export const messages: Record<Locale, CommonMessages> = { ko, ja, en, zh };

export function t(locale: Locale): CommonMessages {
  return messages[locale];
}
