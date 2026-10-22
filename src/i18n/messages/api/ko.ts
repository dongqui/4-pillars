/**
 * API 가 돌려주는 사용자용 오류 문구 (스펙 §4 C). 핸들러는 이 키만 알고(`ApiErrorKey`),
 * 라우트 층의 `src/app/api/_lib/respond.ts` 가 언어에 맞는 문구로 바꾼다.
 *
 * `unauthenticated`·`limit`·`flow_v2_*` 는 클라이언트·테스트가 아는 기존 기계 코드라 키 이름을
 * 그대로 둔다. 상한 오류는 숫자를 받는 함수다.
 */
export const ko = {
  errors: {
    serverError: "서버 오류가 발생했습니다",
    invalidJson: "요청 본문이 유효한 JSON이 아닙니다",
    unauthenticated: "로그인이 필요합니다",
    badRequest: "요청을 확인해 주세요",
    invalidRequest: "잘못된 요청입니다",
    invalidFormat: "요청 형식이 올바르지 않습니다",
    checkInput: "입력을 확인해 주세요",
    retryLater: "잠시 후 다시 시도해 주세요",
    notFound: "항목을 찾을 수 없습니다",
    targetNotFound: "대상을 찾을 수 없습니다",

    profileNotFound: "프로필을 찾을 수 없습니다",
    limit: (max: number) => `프로필은 최대 ${max}개까지 저장할 수 있습니다`,
    counterpartLimit: (max: number) => `저장하지 않은 상대는 최대 ${max}명까지 쌓을 수 있습니다`,
    checkBirth: "생년월일시를 확인해 주세요",
    checkNameBirth: "이름과 생년월일을 확인해 주세요",
    invalidDate: "실제로 있는 날짜인지 확인해 주세요",
    invalidYear: "선택할 수 없는 연도입니다",
    alreadyDeleted: "이미 지워진 사람입니다",
    pickAnother: "다른 사람을 선택해 주세요",
    needSajuFirst: "먼저 사주 정보를 입력해 주세요",

    mapNotFound: "지도를 찾을 수 없습니다",
    mapOwnerOnly: "지도 주인만 지울 수 있습니다",
    mapPeopleLimit: (max: number) => `한 지도에는 최대 ${max}명까지 추가할 수 있습니다`,

    consultNotFound: "상담을 찾을 수 없어요",
    questionLength: "질문을 1자 이상 1000자 이하로 입력해 주세요",
    consultBirthInvalid: "이 생년월일로는 상담을 열 수 없어요",
    consultContinueInvalid: "이 생년월일로는 상담을 이어갈 수 없어요",
    consultClosed: "이 상담은 이미 마무리됐어요",
    consultStartFailed: "상담을 시작하지 못했어요",
    replyFailed: "답변을 받지 못했어요",
    consultRaced: "다른 곳에서 대화가 먼저 진행됐어요. 새로고침하고 다시 시도해 주세요.",

    flowNotFound: "흐름을 찾을 수 없습니다",
    flow_v2_disabled: "지금은 이 기능을 쓸 수 없어요",
    flow_v2_pending_busy: "이미 만드는 중이에요. 잠시 후 다시 확인해 주세요",
    flow_v2_not_applicable: "이 흐름에는 쓸 수 없는 요청이에요",

    insufficientTickets: "이용권이 부족해요",
    paymentPreparing: "결제를 준비 중입니다",
    paymentNotConfirmed: "결제를 확인하지 못했습니다",
    orderNotFound: "주문을 찾을 수 없습니다",
    emailMissing: "이메일 정보가 없습니다. 다시 로그인해 주세요",
    notRefundable: "환불할 수 없는 결제예요",
    refundUnavailable: "지금은 환불을 처리할 수 없어요",
    refundDuplicate: "이미 접수된 환불 요청이 있어요",

    sajuInvalid: "생년월일시를 확인해 주세요",
    generationFailed: "해석을 만들지 못했어요",
  },
};
