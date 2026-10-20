/**
 * common 네임스페이스의 기준 사전. 두 라우트 이상이 같이 쓰는 문구만 여기 둔다.
 *
 * `as const` 를 쓰지 않는다 — 값 타입이 리터럴이 아니라 string 이어야
 * `ja: typeof ko` 가 다른 문자열을 받을 수 있다. 키가 빠지거나 남으면 컴파일 에러.
 */
export const ko = {
  serviceName: "프로젝트 사주",
  siteTitle: "프로젝트 사주",
  siteDescription: "생년월일시로 사주 원국을 계산하는 AI 사주 리포트 서비스",
  /** 이 언어의 이름을 이 언어로. 언어 전환기가 네 사전에서 하나씩 읽는다. */
  localeName: "한국어",
  language: "언어",
  back: "돌아가기",
  retry: "다시 시도",
  close: "닫기",
};
