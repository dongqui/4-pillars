/**
 * 법률 페이지((legal))의 틀 문구. 문서 본문은 사전이 아니라
 * `src/app/[locale]/(legal)/_content/<문서>/<언어>.tsx` 에 있다 — 문단·목록·링크가 섞인 긴 글이라
 * 문자열 사전보다 JSX 가 맞다.
 */
export const ko = {
  /** 문서 머리의 개정일 줄. */
  updated: (date: string) => `최종 개정일: ${date}`,
  /** 번역본 머리의 안내. 원문인 ko 는 없다. */
  translationNote: null as string | null,
  /** 문서 이름 — 랜딩 푸터와 법률 페이지 아래의 문서 목록. */
  nav: {
    terms: "이용약관",
    privacy: "개인정보처리방침",
    refund: "환불정책",
    business: "사업자정보",
  },
};
