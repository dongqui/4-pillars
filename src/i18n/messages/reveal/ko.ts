/** 캐릭터 공개 화면(src/app/[locale]/reveal) 의 문구. */
export const ko = {
  loading: "캐릭터를 찾고 있어요",
  /** 이름이 비면 "당신의". */
  title: (name: string) => `${name ? `${name}님의` : "당신의"} 사주 캐릭터`,
  start: "시작하기",
};
