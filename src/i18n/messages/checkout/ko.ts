import type { PaymentMethodId } from "@/lib/payments/config";

/**
 * 결제(src/app/[locale]/checkout) 의 문구. ko 는 지금 화면 그대로.
 *
 * 금액은 전부 `formatKrw` 가 만든 문자열("₩5,000")을 그대로 받는다 — 통화 표기는 P5 다.
 * 결제 수단의 순서·브랜드 색은 checkout/_lib/methods.ts 가, 이름·설명·로고 글자는 여기가 든다.
 */
export const ko = {
  /** common.back 은 화살표가 없다 — common 후보. */
  back: "← 돌아가기",
  title: "이용권 구매",
  balance: (n: number) => `지금 ${n}장 있어요`,
  preparing: {
    title: "결제를 준비 중입니다",
    desc: "곧 결제 수단을 열어 드릴게요. 조금만 기다려 주세요.",
  },
  refundNote:
    "사용하지 않은 이용권은 결제일로부터 7일 내 전액 환불 가능합니다. 이미 사용한 이용권은 환불되지 않습니다.",
  packages: {
    title: "구매할 이용권",
    tickets: (n: number) => `이용권 ${n}장`,
    bonus: (n: number) => `+${n}장 더`,
    /** price 는 통화 표기된 장당 단가. */
    perTicket: (price: string) => `장당 ${price}`,
  },
  methods: {
    title: "결제 수단",
    currency: "KRW 결제",
    card: { name: "신용 · 체크카드", desc: "국내 카드결제", logo: "카드" },
    naver: { name: "네이버페이", desc: "네이버 앱에서 간편 결제", logo: "N" },
    kakao: { name: "카카오페이", desc: "카카오톡에서 간편 결제", logo: "pay" },
    toss: { name: "토스페이", desc: "토스 앱에서 간편 결제", logo: "toss" },
  } as { title: string; currency: string } & Record<PaymentMethodId, { name: string; desc: string; logo: string }>,
  summary: {
    title: "주문 내역",
    tickets: (n: number) => `이용권 ${n}장`,
    bonus: "묶음 보너스",
    bonusCount: (n: number) => `+${n}장`,
    after: "구매 후 보유",
    count: (n: number) => `${n}장`,
    total: "최종 결제 금액",
    /** 약관 문장. 링크 둘을 품어 다섯 조각 — 조각 순서는 컴포넌트가 before·terms·between·privacy·after 로 그린다. */
    agree: {
      before: "결제 진행 및 ",
      terms: "전자상거래 이용약관",
      between: ", ",
      privacy: "개인정보 처리방침",
      after: "에 동의합니다.",
    },
    payAmount: (amount: string) => `${amount} 결제하기`,
    secure: "PortOne 보안 결제 · NHN KCP",
  },
  pay: {
    button: "결제하기",
    pending: "결제 중…",
    /** 서버가 error 를 주지 않았을 때의 폴백. use-payment 가 setError 로 그대로 보여준다. */
    failed: "결제를 진행하지 못했습니다",
  },
  done: {
    title: "결제 완료",
    desc: "이용권 구매가 완료되었어요.",
    label: "이용권",
    /** 숫자 뒤의 단위. 단위를 뒤에 붙이지 않는 언어(en)는 null. */
    unit: "장" as string | null,
  },
};
