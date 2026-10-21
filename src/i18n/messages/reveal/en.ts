import type { ko } from "./ko";

export const en: typeof ko = {
  loading: "Finding your character",
  title: (name: string) => (name ? `${name}'s Saju character` : "Your Saju character"),
  start: "Get started",
};
