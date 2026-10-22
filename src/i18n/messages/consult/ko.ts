/**
 * 고민상담(src/app/[locale]/consult) 의 문구. ko 값은 화면 그대로.
 *
 * 취소는 common.cancel. 오류 문구 가운데 API 가 주는 body.error 는 C 가 옮기고,
 * 여기엔 클라이언트 폴백(startFailed·replyFailed·offline)만 있다.
 */
export const ko = {
  meta: { title: "고민상담" },
  board: {
    eyebrow: "CONSULT",
    title: "고민상담",
    newButton: "새 상담",
    ticketLabel: "이용권",
    ticketCount: (n: number) => `${n}장`,
    perConsult: "상담 1건에 1장",
    prompt: "무슨 고민이 있으세요?",
    placeholder: "고민을 자유롭게 적어보세요",
    aria: "고민 입력",
    start: "이용권 1장으로 시작하기",
    calling: "상담사를 부르고 있어요…",
    startFailed: "상담을 시작하지 못했어요",
    offline: "연결이 끊겼어요. 다시 시도해 주세요",
  },
  empty: {
    title: "아직 받은 상담이 없어요",
    desc: "지금 고민하는 걸 그대로 적어보세요. 사주를 근거로 답을 정리해 드립니다.",
    cta: "상담 시작하기",
  },
  subject: { label: "상담에 쓰는 사주" },
  ticketModal: {
    title: "이용권이 필요해요",
    /** turns 는 DEFAULT_TURN_LIMIT — 예산이 바뀌면 문구가 따라간다. */
    desc: (turns: number) =>
      `상담 1건을 시작하려면 이용권 1장이 필요합니다. 한 번 열면 그 상담에서 ${turns}번까지 이야기할 수 있어요.`,
    balance: "보유 이용권",
    count: (n: number) => `${n}장`,
    buy: "이용권 구매하기",
    later: "다음에 할게요",
  },
  list: {
    /** 첫 턴이 실패해 제목이 없는 상담 — 재개할 수 있음을 알린다 */
    untitled: "아직 시작하지 않은 상담",
    done: "완료",
    progress: (used: number, limit: number) => `${used}/${limit}`,
  },
  /** 목록 줄과 대화방 날짜 칩이 같은 규칙을 쓴다 */
  date: {
    today: "오늘",
    yesterday: "어제",
    monthDay: (m: number, d: number) => `${m}월 ${d}일`,
  },
  room: {
    /** 첫 턴이 실패한 상담의 머리글 — 목록의 untitled 와 달리 이미 안에 들어와 있다 */
    newTitle: "새 상담",
    backAria: "상담 목록으로",
    closedBadge: "상담 마무리",
    closedNote: "상담이 마무리됐어요.",
    startNew: "새 상담 시작하기",
    remaining: (n: number) => `${n}회 남음`,
    replyFailed: "답변을 받지 못했어요",
    offline: "연결이 끊겼어요. 다시 시도해 주세요",
    typing: "상담사가 답을 쓰고 있어요",
  },
  composer: {
    placeholder: "고민을 자유롭게 적어보세요",
    aria: "질문 입력",
    send: "보내기",
  },
};
