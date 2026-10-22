export type RelationRole =
  | "fill"      // 나를 채워주는 사람
  | "beside"    // 나란히 서는 사람
  | "express"   // 나를 표현하게 하는 사람
  | "move"      // 나를 움직이게 하는 사람
  | "refine";   // 나를 다듬는 사람

export type Feature = "none" | "yukhap" | "chung";

export const ROLE_ORDER: readonly RelationRole[] = [
  "fill",
  "beside",
  "express",
  "move",
  "refine",
] as const;

// 구역·소구역의 표시명(긴 이름, 六合/沖, 15칸 별명)과 관계 메모는 map 사전에 있다 —
// src/i18n/messages/map (displayTitle · regionName · relationNote).
