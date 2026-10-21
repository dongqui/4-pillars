/** 헤더 오버플로 메뉴(components/AppMenu)와 랜딩 계정 메뉴(UserMenu)의 문구. */
export const ko = {
  support: { error: "오류 문의", feedback: "피드백 보내기", refund: "환불 요청" },
  menuAria: "메뉴",
  accountAria: "계정 메뉴",
  loginHint: "로그인하면 캐릭터와 리포트가 계정에 저장돼요.",
  login: "로그인",
  logout: "로그아웃",
  mySaju: "내 사주",
  /** "{이름}님" — 이름 뒤에 붙는 호칭. en 은 호칭이 없다. */
  honorific: (name: string) => `${name}님`,
};
