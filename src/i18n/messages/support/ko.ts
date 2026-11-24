import type { SupportKind } from "@/lib/support/types";

interface KindCopy {
  title: string;
  desc: string;
  /** 고르는 칸의 제목. 피드백은 고를 게 없어 null. */
  picker: string | null;
  textLabel: string;
  placeholder: string;
  submit: string;
  sentTitle: string;
  /** 환불은 완료 문구가 금액에 따라 달라 refund.sentDesc 를 쓴다 — null. */
  sentDesc: string | null;
}

/** 문의 다이얼로그(components/support/SupportDialog)의 문구. 시안(Saju Home.dc.html) 그대로. */
export const ko = {
  kinds: {
    error: {
      title: "오류 문의",
      desc: "문제가 생긴 서비스를 고르고 상황을 알려주세요.",
      picker: "문제가 생긴 서비스",
      textLabel: "자세한 설명",
      placeholder: "어떤 화면에서 어떤 문제가 있었는지 적어주세요.",
      submit: "문의 보내기",
      sentTitle: "문의가 접수되었어요",
      sentDesc: "확인 후 가입하신 이메일로 답변드릴게요.",
    },
    feedback: {
      title: "피드백 보내기",
      desc: "좋았던 점, 아쉬운 점 무엇이든 들려주세요.",
      picker: null,
      textLabel: "내용",
      placeholder: "자유롭게 적어주세요.",
      submit: "피드백 보내기",
      sentTitle: "피드백 고마워요",
      sentDesc: "보내주신 의견은 서비스 개선에 참고할게요.",
    },
    refund: {
      title: "이용권 환불",
      desc: "환불받을 결제를 골라 주세요.",
      picker: "환불 가능한 이용권",
      textLabel: "추가 설명 (선택)",
      placeholder: "필요하면 상황을 덧붙여 주세요.",
      submit: "환불받기",
      sentTitle: "환불이 완료됐어요",
      sentDesc: null,
    },
  } as Record<SupportKind, KindCopy>,
  /** REFUND_REASONS 와 같은 순서. 값은 한국어 정식, 이 배열은 표시만. */
  refundReasons: [
    "실수로 결제했어요",
    "결과가 나오지 않아요",
    "내용이 기대와 달라요",
    "기타",
  ] as readonly [string, string, string, string],
  refund: {
    /**
     * 환불 탭 상단 정책. 결제 화면(CheckoutView)의 안내와 같은 규칙을 말한다.
     * unit 은 통화 표기가 끝난 이용권 한 장 정가("1,000원"·"150円"·"$1.00") — 이 언어의 시장 통화다.
     */
    policy: (unit: string): readonly [string, string] => [
      "결제일로부터 7일 이내, 사용하지 않은 이용권만 환불돼요.",
      `쓴 장수는 장당 ${unit}으로 계산하고, 보너스 장수는 환불되지 않아요.`,
    ],
    reason: "환불 사유",
    /** 버튼은 고른 결제의 환불액 — 안 골랐으면 금액 없이. amount 는 이미 통화 표기된 문자열. */
    button: (amount: string | null) => (amount === null ? "환불받기" : `${amount} 환불받기`),
    pendingTitle: "환불을 접수했어요",
    /**
     * pending 은 돈이 아직 돌아가는 중인 경우다 — 제공자 호출이 실패해 운영자가 마저 처리하거나,
     * Paddle 처럼 접수만 되고 승인이 뒤따르는 결제. 유저에게는 둘 다 "접수" 로 보인다.
     */
    sentDesc: (amount: string, pending: boolean) =>
      pending
        ? "환불을 접수했어요. 처리에 시간이 걸릴 수 있어요."
        : `${amount}이 결제하신 수단으로 돌아가요. 카드사에 따라 3~7일 걸려요.`,
    balance: (n: number) => `지금 남은 이용권 ${n}장`,
    noRefundable: "지금 환불 가능한 이용권이 없어요",
  },
  option: {
    report: "리포트",
    match: "궁합",
    consult: "상담",
    flow: (year: number | null) => (year === null ? "한 해의 흐름" : `${year} 한 해의 흐름`),
    map: "관계 지도",
    other: "기타",
    otherSub: "목록에 없는 문제예요",
    deleted: "삭제된 항목",
    untitledConsult: "제목 없는 상담",
    pair: (a: string, b: string) => `${a} × ${b}`,
    /** 환불 줄 — tickets 는 common.tickets 로, amount 는 통화 표기된 문자열. */
    purchase: (tickets: string, amount: string) => `${tickets} · ${amount}`,
    refundSub: (remaining: number, amount: string) => `남은 ${remaining}장 → ${amount} 환불`,
  },
  fail: "보내지 못했어요. 잠시 후 다시 시도해 주세요.",
  loadFailed: "목록을 불러오지 못했어요.",
  retry: "다시 시도",
  sending: "보내는 중…",
  ok: "확인",
  close: "닫기",
};
