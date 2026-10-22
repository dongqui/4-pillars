// v2 결과 화면의 섹션 메타·고정 링크. 화면(FlowBodyV2)과 테스트가 같은 출처를 본다.
// 제목·문구는 flow 사전의 v2 가 든다 — 여기는 번호·키·경로만.

export const V2_SECTIONS = [
  { key: "overview", no: "01" },
  { key: "career", no: "02" }, // 제목은 careerTitle 이 채운다
  { key: "money", no: "03" },
  { key: "romance", no: "04" },
  { key: "relationships", no: "05" },
  { key: "months", no: "06" },
  { key: "closing", no: "07" },
] as const;

/** 섹션 끝 CTA 의 경로. 라벨은 flow 사전의 v2.cta 가 같은 키로 든다. */
export const CTA_HREF = {
  career: (profileId: string) => `/consult?profile=${profileId}`,
  romance: () => "/match",
  relationships: () => "/map",
} as const;

export const monthAnchor = (i: number) => `month-${String(i).padStart(2, "0")}`;
