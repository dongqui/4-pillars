import { ko } from "./ko";

// D1 전까지 ko 폴백. 스펙 §4 "단계 사이의 스텁" — D1 이 값을 채우고 no-hangul.test.ts 의 todo 를 푼다.
export const ja: typeof ko = ko;
