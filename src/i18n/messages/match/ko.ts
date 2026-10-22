import type { RelationBadge, RelationKind } from "@/lib/saju-core";
import type { DraftField } from "@/app/[locale]/match/_lib/to-counterpart";

/**
 * 궁합(src/app/[locale]/match 와 match/[id])의 문구. ko 값은 화면 그대로.
 *
 * 관계 유형 라벨·고정 역할·섹션 제목·관계 종류·배지는 여기 없다 — `relations` 어댑터가 준다.
 * `hero.kind`·`hero.badgePrefix` 는 saju-core/synastry.ts 의 KIND_LABEL·BADGE_PREFIX 를
 * **리터럴로 복사**한 것이다(어댑터가 없고, 엔진은 export 하지 않는다). match.test.ts 가
 * synastryLabel 과 전 조합을 대조한다.
 *
 * 취소·양력·음력·윤달은 common(cancel, terms.calendar) 을 읽는다.
 */
export const ko = {
  meta: { title: "궁합" },
  heading: "궁합 보기",
  toggle: {
    title: "새 궁합 보기",
    openHint: "나와 상대를 고르면 돼요",
    closedHint: "이용권 1장으로 새 궁합을 볼 수 있어요",
  },
  me: {
    title: "나는 누구인가요?",
    hint: "저장된 사람 중에서 골라주세요",
    placeholder: "내 사주를 골라주세요",
    add: "내 사주 추가하기",
    formTitle: "내 사주 추가",
    submit: "추가하기",
    saveLabel: "이 프로필 저장하기",
    saveHint: "저장하면 다음에도 골라서 바로 볼 수 있어요",
    /** 아직 고르지 않았을 때 관계 칸의 라벨에 서는 이름 */
    fallbackName: "나",
  },
  other: {
    title: "상대는 누구인가요?",
    hint: "저장된 사람 중에서 고르거나 새로 입력해요",
    placeholder: "상대를 골라주세요",
    add: "새로 입력하기",
    formTitle: "상대 정보 입력",
    submit: "이 사람으로 보기",
    saveLabel: "이 사람 프로필 저장하기",
    saveHint: "저장하지 않으면 이번 궁합에만 사용해요",
    fallbackName: "상대",
  },
  cta: {
    submit: "궁합 보기",
    pending: "만드는 중...",
    pickBoth: "두 사람을 모두 골라주세요",
    ready: "이용권 1장으로 바로 볼 수 있어요",
    fillRoles: "관계에서 두 사람의 역할을 채워 주세요",
  },
  /** 클라이언트 폴백 문구. API 가 주는 body.error 는 C 가 사전으로 옮긴다. */
  errors: {
    profileLimit:
      "저장할 수 있는 사람 20명을 다 채웠어요. '이 프로필 저장하기' 를 끄면 이번 궁합에는 쓸 수 있어요.",
    saveFailed: "저장하지 못했어요",
    createFailed: "궁합을 만들지 못했어요",
    offline: "연결이 끊겼어요. 다시 시도해 주세요",
  },
  form: {
    name: "이름",
    gender: { male: "남성", female: "여성" },
    birth: "생년월일",
    unit: { year: "년", month: "월", day: "일", hour: "시", minute: "분" },
    aria: { year: "생년", month: "생월", day: "생일", hour: "태어난 시", minute: "태어난 분" },
    time: "태어난 시간",
    dontKnow: "태어난 시간을 몰라요",
    country: "태어난 나라",
    countryHint: "시간대로 시(時)를 보정해요. 지역까지 고르려면 퍼널에서 입력해 주세요.",
    /** 칸 묶음마다 한 줄. 무엇이 남았는지만 말하고 규칙을 설명하지 않는다. */
    hints: {
      name: "이름을 적어 주세요",
      birth: "생년월일을 네 자리 연도까지 정확히 적어 주세요",
      time: "태어난 시각을 적어 주세요. 모르면 '태어난 시간을 몰라요' 를 눌러요",
    } as Record<DraftField, string>,
    saving: "저장하는 중...",
  },
  select: {
    /** 저장하지 않기로 한 줄 — 다음에 없을 사람이라 목록에서 바로 보여야 한다. */
    unsaved: (birthLabel: string) => `${birthLabel} · 저장 안 함`,
  },
  relation: {
    title: "두 사람은 어떤 관계인가요?",
    hint: "관계에 따라 더 맞춤 해석을 드려요",
    swap: (name: string, role: string) => `${name}이 ${role} · 바꾸기 ↔`,
    roleOf: (name: string) => `${name}은`,
    roleHint: (name: string) => `${name}의 역할을 적어 주세요`,
    example: { subject: "예: 멘토", counterpart: "예: 멘티" },
  },
  past: {
    title: "이미 본 궁합",
    count: (n: number) => `${n}건`,
    note: "한 번 본 궁합은 다시 열 때 이용권을 쓰지 않아요",
    pair: (a: string, b: string) => `${a} × ${b}`,
    /** '기타' 는 유형 라벨 대신 사용자가 적은 두 역할 */
    customBadge: (a: string, b: string) => `${a}-${b}`,
    /** 같은 해의 날짜. 다른 해는 format.ts 의 formatDate. */
    monthDay: (m: number, d: number) => `${m}월 ${d}일`,
  },
  noSubject: {
    title: "먼저 내 사주를 저장해 주세요",
    desc: "궁합은 내 사주와 상대의 사주를 함께 봐요.",
    cta: "내 사주 저장하기",
  },
  hero: {
    /** relation.type 이 null 인 행 */
    pairLabel: "두 사람",
    customPair: (a: string, b: string) => `${a} - ${b}`,
    kind: {
      생아: "나를 채워 주는 쌍",
      비아: "결이 닮은 쌍",
      아생: "내가 내어 주는 쌍",
      아극: "내가 이끄는 쌍",
      극아: "나를 다잡는 쌍",
    } as Record<RelationKind, string>,
    badgePrefix: { 동일일주: "거울처럼", 육합: "맞물리며", 충: "부딪히며" } as Record<RelationBadge, string>,
    /** 배지가 분류를 수식한다 — 어순은 언어마다 다르니 여기서 합친다. */
    label: (prefix: string | null, kind: string) => (prefix === null ? kind : `${prefix} ${kind}`),
  },
  body: {
    pull: "끌리는 지점",
    friction: "부딪히는 지점",
    toMe: "나에게",
    toYou: "상대에게",
    changeInMe: "내가 받는 변화",
    changeInYou: "상대가 받는 변화",
    changeBetween: "둘 사이에 생기는 변화",
    onset: "갈등이 시작되면",
    escalation: "감정이 커지면",
    recovery: "다시 관계를 회복할 때",
    blindSpot: "놓치기 쉬운 부분",
  },
  analyzing: "남은 이야기를 마저 풀어보고 있어요",
  error: {
    title: "궁합을 만들지 못했어요",
    desc: "서술을 쓰는 중에 문제가 생겼어요. 새로고침해서 다시 시도해 주세요.",
  },
  rateLimited: {
    title: "잠시 후에 다시 열어주세요",
    desc: "짧은 시간에 궁합을 너무 많이 만들었어요. 한 시간 뒤에 이 화면을 다시 열면 이어서 만들어 드려요.",
  },
  outOfTickets: {
    title: "이용권이 부족해요",
    desc: "궁합을 볼 이용권이 없어요. 구매하면 이 화면으로 돌아와 바로 이어서 볼 수 있어요.",
    cta: "구매하고 이어서 보기",
  },
};
