import type { ko } from "./ko";

export const zh: typeof ko = {
  loading: "正在寻找你的角色",
  title: (name: string) => (name ? `${name}的八字角色` : "你的八字角色"),
  start: "开始",
};
