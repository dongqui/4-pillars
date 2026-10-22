import type { FlowSectionKey } from "@/app/api/flows/_lib/sections/derive";
import type {
  Career,
  CareerKind,
  Concern,
  ContextReference,
  Relationship,
  YearRelation,
} from "@/lib/flows/context";

/**
 * 한 해의 흐름(src/app/[locale]/flow) 의 문구. ko 는 지금 화면 그대로.
 *
 * 상황 선택지(career·relationship·concern)의 `value` 는 와이어 값이라 src/lib/flows/context.ts 에
 * 남고 라벨만 여기 있다. careerTitle 의 ko 는 프롬프트 입력(request.careerTitle)과 같은 글자여야
 * 한다 — API 는 `careerTitle("ko", …)` 로 읽는다.
 *
 * 날짜·기간은 src/i18n/format.ts 의 formatDate·formatYearMonth 결과를 받아 어순만 정한다.
 */
export const ko = {
  meta: { title: "한 해의 흐름" },
  career: {
    employed: "직장인",
    freelance: "프리랜서",
    business: "자영업 · 사업",
    student: "학생",
    preparing: "취업 · 진로 준비 중",
    taking_break: "잠시 쉬는 중",
    home_care: "가사 · 돌봄",
    unspecified: "말하고 싶지 않아요",
  } as Record<Career, string>,
  relationship: {
    single: "솔로",
    crushing: "썸",
    dating: "연애 중",
    partnered: "기혼 · 파트너",
    complicated: "복잡해요",
    unspecified: "말하고 싶지 않아요",
  } as Record<Relationship, string>,
  concern: {
    career: "일",
    money: "돈",
    romance: "연애",
    relationships: "대인관계",
    overall: "전체",
  } as Record<Concern, string>,
  careerTitle: {
    job: "직업운",
    study: "학업운",
    preparing: "취업·진로운",
    activity: "일과 활동",
  } as Record<CareerKind, string>,
  yearTag: { past: "지난 해", present: "올해", future: "다가올 해" } as Record<YearRelation, string>,
  /** 달 안의 시기. 입춘 시각을 날짜로 노출하지 않고 눅인다. */
  phase: { early: "초", mid: "중순", late: "말" },
  monthName: (m: number) => `${m}월`,
  /** 연도 칸의 입춘 구간. start·end 는 formatDate 결과. */
  range: (start: string, end: string) => `${start} – ${end}`,
  /** "2027년 2월 초부터 2028년 2월 초까지". sYm·eYm 은 formatYearMonth 결과, phase 는 위 phase 값. */
  period: (sYm: string, sPhase: string, eYm: string, ePhase: string) => `${sYm} ${sPhase}부터 ${eYm} ${ePhase}까지`,
  /** "3월 초 ~ 4월 초". sM·eM 은 monthName 결과. */
  monthRange: (sM: string, sPhase: string, eM: string, ePhase: string) => `${sM} ${sPhase} ~ ${eM} ${ePhase}`,
  start: {
    outcome402: "이용권이 부족해요. 구매하면 이 화면으로 돌아와 바로 이어서 볼 수 있어요.",
    buy: "구매하고 이어서 보기",
    outcome429: "한 해의 흐름 생성 시간당 한도에 도달했어요. 잠시 후 다시 시도해 주세요.",
    outcome409: "이미 만들고 있는 리포트가 있어요. 잠시 뒤 결과 화면에서 확인해 주세요.",
    outcome401: "로그인이 끊겼어요. 다시 로그인해 주세요.",
    relogin: "다시 로그인하기",
    retry: "잠시 후 다시 시도해 주세요.",
  },
  confirm: {
    eyebrow: "한 해의 흐름",
    noPeople: "먼저 사주 정보를 저장해주세요.",
    addSaju: "사주 추가하기",
    title: "어떤 해를 살펴볼까요?",
    lead: "사주와 연도를 고르면 그 해의 기운, 조심할 시기, 잘 흐를 시기를 정리해 드려요.",
    whose: "누구의 흐름인가요?",
    owned: (n: number) => `${n}개 보유`,
    add: "사주 추가",
    addShort: "추가",
    which: "어떤 해인가요?",
    purchased: (n: number) => `구매한 해 ${n}개`,
    purchasedNone: "구매한 해 없음",
    ipchunStrong: "사주의 한 해는 입춘부터 시작해요.",
    ipchunRest: " 1월 1일이 아니라 2월 초부터 다음 해 2월 초까지의 흐름입니다.",
    have: "보유",
    oneTicket: "이용권 1장",
    age: (n: number) => `만 ${n}세`,
  },
  pay: {
    aria: (year: number) => `${year}년 흐름 열기`,
    eyebrow: (name: string) => `${name} · 한 해의 흐름`,
    title: (year: number) => `${year}년, 아직 열지 않은 해예요`,
    range: (range: string) => `${range} · 입춘 기준`,
    open: "이용권으로 열기",
    preparing: "준비하는 중…",
    balance: (n: number) => `보유 ${n}장`,
    noBalance: "보유한 이용권이 없어요",
    cost: "1장",
    later: "다음에 볼게요",
  },
  situation: {
    aria: "지금 상황 알려주기",
    eyebrow: (name: string, year: number) => `${name} · ${year}년 흐름`,
    title: "지금 상황을 알려주세요",
    subPast: "선택한 해가 시작될 무렵의 상황을 알려주세요. 기억이 정확하지 않아도 괜찮아요.",
    subNow: "지금의 상황을 기준으로 설명을 맞춰요. 그해 내내 같은 상황이라고 보진 않아요.",
    career: "현재 직업",
    relationship: "연애 상태",
    concern: "가장 궁금한 것",
    privacy: "답변은 이 리포트를 쓰는 데만 쓰이고, 리포트와 함께 저장돼요.",
    submit: "리포트 만들기",
    busy: "준비하는 중…",
    later: "다음에 할게요",
  },
  result: {
    loading: "선택한 해의 운세를 정리하고 있어요",
    who: (name: string, year: number) => `${name} · ${year}년`,
    otherYears: "다른 해도 살펴보기",
    keywords: (year: number) => `${year}년의 키워드`,
    flowOf: (year: number) => `${year}년의 흐름`,
    error: {
      title: "흐름을 만들지 못했어요",
      desc: "서술을 쓰는 중에 문제가 생겼어요. 새로고침해서 다시 시도해 주세요.",
    },
    errorV2: {
      title: "운세를 완성하지 못했어요",
      desc: "다시 시도해 주세요. 이미 사용한 이용권은 다시 차감되지 않아요.",
      retry: "다시 시도",
      retrying: "다시 시도하는 중…",
      done: "이미 완성된 리포트가 있어요",
      failed: "잠시 후 다시 시도해 주세요.",
    },
    tickets: {
      title: "이용권이 부족해요",
      desc: "한 해의 흐름을 볼 이용권이 없어요. 구매하면 이 화면으로 돌아와 바로 이어서 볼 수 있어요.",
      cta: "구매하고 이어서 보기",
    },
    limited: {
      title: "잠시 후에 다시 열어주세요",
      desc: "짧은 시간에 흐름을 너무 많이 열었어요. 잠시 후에 이 화면을 다시 열면 이어서 만들어 드려요.",
    },
    pivot: "흐름이 바뀌는 달",
    now: "현재",
  },
  v1: {
    sections: {
      overview: "한 해의 흐름",
      rising: "힘이 실리는 것",
      straining: "부담되는 것",
      work: "일과 선택",
      relating: "관계",
      money: "돈과 현실",
      months: "월별 흐름",
      closing: "이 해의 포인트",
    } as Record<FlowSectionKey, string>,
    missingTitle: "아직 만들어지지 않았어요",
    missing: {
      failed:
        "이 부분을 쓰는 중에 문제가 생겨 비워 뒀어요. 새로고침하면 이 부분만 다시 만들어요. 이용권은 다시 쓰이지 않아요.",
      "rate-limit":
        "짧은 시간에 흐름을 너무 많이 열어서 이 부분은 아직 못 만들었어요. 잠시 후에 이 화면을 다시 열면 이어서 만들어 드려요.",
      tickets: "이용권이 모자라 이 부분은 아직 못 만들었어요. 이용권을 채우면 이어서 만들어 드려요.",
    } as Record<"failed" | "rate-limit" | "tickets", string>,
    monthsTitle: "이렇게 흘러가요",
    closingTitle: "기억할 것",
    /** 링크를 품은 문장 — before · link · after 순서로 그린다. */
    workCta: {
      before: (year: number) => `${year}년 고민 중인 선택이 있다면 `,
      link: "고민상담",
      after: "에서 더 구체적으로 이야기해볼 수 있어요.",
    },
    relatingCta: {
      before: "마음에 걸리는 사람이 있다면 ",
      link: "궁합",
      after: "에서 두 사람의 관계를 더 자세히 볼 수 있어요.",
    },
  },
  v2: {
    sections: {
      overview: "총운",
      money: "재물운",
      romance: "연애운",
      relationships: "대인운",
      months: "월별 운세",
      closing: "이 해를 잘 보내는 법",
    },
    noPivot: "큰 전환점으로 따로 표시한 달은 없어요. 달마다 주의할 점은 아래에서 확인하세요.",
    disclaimer: "사주를 바탕으로 한 해석이에요. 실제 선택은 현재 상황과 확인 가능한 정보를 함께 살펴 결정해 주세요.",
    reference: {
      current_baseline: "지금 상황을 참고했어요",
      selected_year_start: "선택한 해 초의 상황을 참고했어요",
      unspecified: null,
    } as Record<ContextReference, string | null>,
    cta: {
      career: "내 상황 더 이야기하기",
      romance: "궁합 보기",
      relationships: "관계 지도 보기",
    },
    opportunity: "기회",
    caution: "주의할 점",
    action: "이렇게 해보세요",
  },
};
