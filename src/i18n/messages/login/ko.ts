import type { SocialProvider } from "@/app/[locale]/login/_components/providers";

/**
 * 로그인(src/app/[locale]/login) 의 문구. ko 는 지금 화면 그대로.
 *
 * 공급자 표시명은 고유명사지만 언어별 표기가 다르다(ja 카타카나) — 그래서 사전이다.
 * 약관 문장은 링크 둘을 품어 다섯 조각으로 나눈다; 어순이 언어마다 달라 조각 순서는
 * 컴포넌트가 아니라 각 언어가 정한다(before·terms·between·privacy·after 를 그 순서로 그린다).
 */
export const ko = {
  /** common.back 은 화살표가 없다 — common 후보. */
  back: "← 돌아가기",
  /** brand 는 common.brandMark — 서비스명은 P6 가 common 한 곳에서 바꾼다. */
  title: (brand: string) => `${brand}에 오신 걸 환영해요`,
  lead1: "간편 로그인으로 3초 만에 시작하세요.",
  lead2: "처음이라면 자동으로 가입돼요.",
  error: {
    oauth: "로그인에 실패했어요. 다시 시도해 주세요.",
    email1: "이메일 제공에 동의해야 가입할 수 있어요.",
    email2: "결제 영수증을 보내드리려면 이메일이 필요해요.",
    review: "아이디(이메일) 또는 비밀번호가 맞지 않아요.",
    throttled: "시도가 너무 많아요. 10분 뒤에 다시 해 주세요.",
  },
  provider: {
    kakao: "카카오로 계속하기",
    google: "Google로 계속하기",
    line: "LINE으로 계속하기",
    apple: "Apple로 계속하기",
  } as Record<SocialProvider, string>,
  recent: "최근 로그인",
  /** PG 심사용 임시 폼(review-login). 심사가 끝나면 폼과 함께 걷는다. */
  review: {
    or: "또는",
    id: "아이디 또는 이메일",
    password: "비밀번호",
    submit: "로그인",
  },
  notice: {
    before: (brand: string) => `계속하면 ${brand}의 `,
    terms: "이용약관",
    between: " 및 ",
    privacy: "개인정보 처리방침",
    after: "에 동의하는 것으로 간주됩니다.",
  },
  secure: "🔒 입력하신 출생 정보는 안전하게 보관돼요",
};
