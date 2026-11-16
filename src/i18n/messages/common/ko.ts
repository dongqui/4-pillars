import type { Branch, Element, Stem, TenGod, TenGodGroup, YinYang } from "@/lib/saju-core";
import { formatDigits, formatMoney, type Currency } from "@/lib/payments/currency";

/**
 * common 네임스페이스의 기준 사전. 두 라우트 이상이 같이 쓰는 문구만 여기 둔다.
 *
 * `as const` 를 쓰지 않는다 — 값 타입이 리터럴이 아니라 string 이어야
 * `ja: typeof ko` 가 다른 문자열을 받을 수 있다. 키가 빠지거나 남으면 컴파일 에러.
 *
 * `terms` 는 사주 용어표다 (스펙 §1). 모든 네임스페이스가 용어를 쓸 때 이 값을 참조하거나
 * 베낀다 — 리포트는 "Day Master", 지도는 "Day Stem" 처럼 갈리지 않게 자리를 하나로 모은다.
 * 한글 리터럴 키(목·비견…)는 엔진 타입과 같은 글자라 Record<Element, string> 처럼 묶는다.
 */
export const ko = {
  serviceName: "프로젝트 사주",
  siteTitle: "프로젝트 사주",
  siteDescription: "생년월일시로 사주 원국을 계산하는 AI 사주 리포트 서비스",
  /** 이 언어의 이름을 이 언어로. 언어 전환기가 네 사전에서 하나씩 읽는다. */
  localeName: "한국어",
  language: "언어",
  back: "돌아가기",
  retry: "다시 시도",
  close: "닫기",

  confirm: "확인",
  cancel: "취소",
  save: "저장",
  delete: "삭제",
  login: "로그인",
  logout: "로그아웃",
  start: "시작하기",
  free: "무료",
  /** 소셜 제공자가 이름을 안 줄 때의 표시 이름 폴백. */
  member: "회원",
  /** 로고의 글자 마크. */
  brandMark: "사주",
  tickets: (n: number) => `이용권 ${n}장`,
  /**
   * 금액을 말로 적는 표기 — 랜딩·홈·환불 탭이 쓴다. amount 는 통화 최소 단위다.
   * 자기 시장의 통화만 단위를 뒤에 붙이고("1,000원"), 남의 통화는 기호로 적는다("$4.50").
   * 결제 화면은 이걸 쓰지 않고 어느 언어에서나 기호 표기(formatMoney)다.
   */
  price: (amount: number, currency: Currency): string =>
    currency === "KRW" ? `${formatDigits(amount, currency)}원` : formatMoney(amount, currency),
  unknownTime: "시간 모름",
  /** 목록 메타: 오늘 / 어제 / M월 D일 — 문의·상담·궁합이 같이 쓴다. */
  date: { today: "오늘", yesterday: "어제", monthDay: (m: number, d: number) => `${m}월 ${d}일` },
  /** "← 돌아가기" — 로그인·결제 화면의 뒤로 가기. */
  backArrow: "← 돌아가기",
  /** 목록 두 번째 줄 — "1990년 4월 5일 · 오전 7:20" / "… · 시간 모름". */
  birthLabel: (date: string, time: string | null) => `${date} · ${time ?? "시간 모름"}`,

  legal: {
    terms: "이용약관",
    privacy: "개인정보처리방침",
  },

  terms: {
    saju: "사주",
    chart: "원국",
    dayMaster: "일간",
    pillars: { day: "일주", year: "연주", month: "월주", hour: "시주" },
    stems: "천간",
    branches: "지지",
    fiveElements: "오행",
    elements: { 목: "목", 화: "화", 토: "토", 금: "금", 수: "수" } as Record<Element, string>,
    yinYang: { 음: "음", 양: "양" } as Record<YinYang, string>,
    tenGods: "십성",
    tenGod: {
      비견: "비견",
      겁재: "겁재",
      식신: "식신",
      상관: "상관",
      편재: "편재",
      정재: "정재",
      편관: "편관",
      정관: "정관",
      편인: "편인",
      정인: "정인",
    } as Record<TenGod, string>,
    tenGodGroup: { 비겁: "비겁", 식상: "식상", 재성: "재성", 관성: "관성", 인성: "인성" } as Record<
      TenGodGroup,
      string
    >,
    /** 간지 글자. ko 만 한글, 나머지는 한자. */
    stem: { 갑: "갑", 을: "을", 병: "병", 정: "정", 무: "무", 기: "기", 경: "경", 신: "신", 임: "임", 계: "계" } as Record<
      Stem,
      string
    >,
    branch: {
      자: "자",
      축: "축",
      인: "인",
      묘: "묘",
      진: "진",
      사: "사",
      오: "오",
      미: "미",
      신: "신",
      유: "유",
      술: "술",
      해: "해",
    } as Record<Branch, string>,
    daeun: "대운",
    sewun: "세운",
    yongsin: "용신",
    huisin: "희신",
    wolun: "월운",
    /** 지지 자리 — 궁합 [사실] 의 "일지-월지 충" 같은 줄. */
    branchAt: { year: "년지", month: "월지", day: "일지", hour: "시지" },
    /** [사실] 블록의 "성별:" 값. 퍼널 사전과 따로 둔다 — 프롬프트가 화면 사전을 읽지 않는다. */
    gender: { male: "남성", female: "여성" },
    ipchun: "입춘",
    calendar: { solar: "양력", lunar: "음력", leapMonth: "윤달" },
    tie: { 육합: "육합", 충: "충" },
    ticket: "이용권",
    report: "리포트",
    match: "궁합",
    map: "관계 지도",
    consult: "고민상담",
    flow: "한 해의 흐름",
  },
};
