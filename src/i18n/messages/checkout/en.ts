import type { ko } from "./ko";

const tickets = (n: number) => (n === 1 ? "1 ticket" : `${n} tickets`);

export const en: typeof ko = {
  back: "← Back",
  title: "Buy tickets",
  balance: (n: number) => `You have ${tickets(n)} right now`,
  preparing: {
    title: "Payments are being set up",
    desc: "Payment methods will open soon. Please hang on a moment.",
  },
  refundNote:
    "Unused tickets can be fully refunded within 7 days of payment. Used tickets can't be refunded.",
  packages: {
    title: "Tickets to buy",
    tickets,
    bonus: (n: number) => `+${n} extra`,
    perTicket: (price: string) => `${price} per ticket`,
  },
  methods: {
    title: "Payment method",
    currency: "Charged in KRW",
    card: { name: "Credit · debit card", desc: "Korean-issued cards", logo: "Card" },
    naver: { name: "Naver Pay", desc: "Pay quickly in the Naver app", logo: "N" },
    kakao: { name: "Kakao Pay", desc: "Pay quickly in KakaoTalk", logo: "pay" },
    toss: { name: "Toss Pay", desc: "Pay quickly in the Toss app", logo: "toss" },
  },
  summary: {
    title: "Order summary",
    tickets,
    bonus: "Bundle bonus",
    bonusCount: (n: number) => `+${n}`,
    after: "Balance after purchase",
    count: (n: number) => tickets(n),
    total: "Total",
    agree: {
      before: "I agree to proceed with payment under the ",
      terms: "Terms of Service",
      between: " and the ",
      privacy: "Privacy Policy",
      after: ".",
    },
    payAmount: (amount: string) => `Pay ${amount}`,
    secure: "Secured by PortOne · NHN KCP",
  },
  pay: {
    button: "Pay",
    pending: "Paying…",
    failed: "The payment couldn't go through",
  },
  done: {
    title: "Payment complete",
    desc: "Your tickets have been added.",
    label: "Tickets",
    unit: null,
  },
};
