import type { ko } from "./ko";


const tickets = (n: number) => (n === 1 ? "1 ticket" : `${n} tickets`);

export const en: typeof ko = {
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
  paddle: {
    title: "Payment method",
    desc: "You'll choose a card or another payment method in the Paddle checkout on the next step.",
    currency: (code: string) => `Charged in ${code}`,
  },
  summary: {
    title: "Order summary",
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
    securePaddle: "Secured by Paddle",
    merchantOfRecord:
      "Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders.",
  },
  pay: {
    button: "Pay",
    pending: "Paying…",
    failed: "The payment couldn't go through",
    confirming: "We're confirming your payment. Your tickets will be added shortly.",
  },
  done: {
    title: "Payment complete",
    desc: "Your tickets have been added.",
    label: "Tickets",
    unit: null,
  },
};
