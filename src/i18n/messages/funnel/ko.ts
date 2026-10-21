import type { StepKey } from "@/app/[locale]/funnel/_lib/steps";

const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * 퍼널(src/app/[locale]/funnel) 의 문구. 제목이 두 줄로 꺾이는 자리는 title1·title2 로 나눈다 —
 * 모바일에서 <br> 이 들어가는 자리가 언어마다 다를 수 있어 줄을 사전이 정한다.
 */
export const ko = {
  layout: {
    eyebrow: "사주 정보 입력",
    title1: "몇 가지만 알려주시면",
    title2: "사주를 분석해드려요",
    lead: "정확한 출생 정보일수록 더 깊이 있는 리포트를 받아보실 수 있어요.",
    secure: "🔒 입력 정보는 안전하게 보관돼요",
    backAria: "이전",
  },
  footer: {
    prev: "← 이전",
    next: "다음",
    start: "사주 분석 시작",
  },
  stepper: {
    name: { label: "이름", sub: "리포트 표시 이름" },
    gender: { label: "성별", sub: "양·음 기운 해석" },
    birth: { label: "생년월일", sub: "만세력 환산" },
    time: { label: "태어난 시간", sub: "시주 계산" },
    birthplace: { label: "출생지", sub: "지역 기반 조정" },
    review: { label: "확인", sub: "입력 내용 검토" },
  } as Record<StepKey, { label: string; sub: string }>,
  leave: {
    title: "입력을 그만두시겠어요?",
    desc: "지금 나가면 입력한 사주 정보가 사라져요. 다시 오시면 처음부터 입력해야 해요.",
    stay: "계속 입력",
    leave: "나가기",
  },
  calculating: {
    /** 이름이 비면 "당신의". */
    line: (name: string) => `${name ? `${name}님의` : "당신의"} 사주를 세우고 있어요`,
  },
  name: {
    title: "이름을 알려주세요",
    sub: "리포트에 표시할 이름이에요.",
    placeholder: "이름",
    aria: "이름",
  },
  gender: {
    /** 이름이 비면 "회원님의". */
    title1: (name: string) => `${name || "회원"}님의 성별은`,
    title2: "무엇인가요?",
    sub: "양·음 기운 해석에 사용돼요.",
    aria: "성별",
    male: "남성",
    female: "여성",
  },
  birth: {
    title1: "생년월일을",
    title2: "입력해주세요",
    sub: "달력 종류를 먼저 선택해주세요.",
    solar: "양력",
    lunar: "음력",
    lunarNote: "음력은 한국 음력 기준이에요. 중국 음력과 드물게 하루 다를 수 있어요.",
    placeholder: "생년월일 선택",
    aria: "생년월일",
    leap: "윤달",
    leapHint: (month: number) => `${month}월에 윤달로 태어났다면 켜주세요`,
    sheetTitle: "생년월일",
    wheel: {
      year: { label: "년", format: (v: number) => `${v}년` },
      month: { label: "월", format: (v: number) => `${v}월` },
      day: { label: "일", format: (v: number) => `${v}일` },
    },
  },
  time: {
    title1: "태어난 시간을",
    title2: "알려주세요",
    sub: "시(時) 기둥 계산에 사용돼요.",
    placeholder: "시간 선택",
    aria: "태어난 시간",
    dontKnow: "태어난 시간을 몰라요",
    sheetTitle: "태어난 시간",
    wheel: {
      hour: { label: "시", format: (v: number) => `${pad2(v)}시` },
      minute: { label: "분", format: (v: number) => `${pad2(v)}분` },
    },
  },
  place: {
    title: "어디서 태어났나요?",
    sub: "출생지 시간대와 경도로 시(時)를 보정해요.",
    searchPlaceholder: "지역 검색",
    searchAria: "지역 검색",
    noResult: "검색 결과가 없어요",
    dontKnow: "잘 모르겠어요 (나라의 대표 지역으로 계산해요)",
    singleZone: "이 나라의 시간대로 계산해요.",
    noCorrection: "경도 보정 없이 시계 시각으로 시(時)를 봐요.",
  },
  review: {
    title1: "입력 내용을",
    title2: "확인해주세요",
    sub: "맞다면 분석을 시작할게요.",
    keys: { name: "이름", gender: "성별", birth: "생년월일", time: "태어난 시간", place: "출생지" },
    unknownPlace: "출생지 모름",
    /** "양력 2020년 4월 1일" / "음력(윤달) …" / 날짜가 없으면 "양력 -". */
    calendarLabel: (calendar: "solar" | "lunar", isLeapMonth: boolean, date: string | null) =>
      `${calendar === "solar" ? "양력" : isLeapMonth ? "음력(윤달)" : "음력"} ${date ?? "-"}`,
  },
};
