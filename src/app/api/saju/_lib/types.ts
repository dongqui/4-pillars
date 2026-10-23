import type { ApiErrorBody } from "@/app/api/_lib/respond";
import type { SajuAnalysis } from "@/lib/saju-core";
import type { Locale } from "@/i18n/locales";
import type { Interpretation, SectionKey } from "./sections";

// 해석의 shape 은 전부 ./sections 레지스트리가 정의한다. 여기서 다시 선언하지 않는다.
export type { Interpretation, SectionKey } from "./sections";

/** API 에러 응답 본문 */
export type ErrorResponse = ApiErrorBody;

/** API 성공 응답 */
export interface SajuResponse {
  /** 요청받은 이름 (해석엔 미반영, echo용) */
  name: string;
  analysis: SajuAnalysis;
  /** 요청한 섹션 중 확보된 것만. 실패·미생성 섹션은 빠진다. */
  interpretation: Partial<Interpretation>;
  /** 요청한 섹션이 전부 캐시에 있었는지 */
  cached: boolean;
}

/**
 * 해석 생성기 (LLM 어댑터).
 *
 * 섹션 단위로 받는 이유: 한 섹션이 스키마 검증에 실패해도 나머지는 살리고,
 * 캐시에 없는 섹션만 골라 다시 뽑기 위해서다.
 *
 * ⚠️ 캐시 주의: 섹션은 (4기둥 + 성별)로만 캐시된다(chartKey 참조).
 * 따라서 서술은 원국·성별에서 파생되는 사실만 사용해야 한다.
 */
export interface InterpretationGenerator {
  /** 생성 모델 식별자 (DB에 기록) */
  readonly model: string;
  generateSections(
    analysis: SajuAnalysis,
    keys: SectionKey[],
    /** 서술을 쓸 언어. 문체 블록·예시·스키마 배율이 따른다 */
    locale: Locale,
  ): Promise<Partial<Interpretation>>;
}
