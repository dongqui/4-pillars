import type { ko } from "./ko";

export const zh: typeof ko = {
  title: "购买使用券",
  balance: (n: number) => `现在有 ${n} 张`,
  preparing: {
    title: "正在准备支付",
    desc: "很快就会开放支付方式。请稍等一下。",
  },
  refundNote:
    "未使用的使用券可在付款日起 7 天内全额退款。已使用的使用券不可退款。",
  packages: {
    title: "要购买的使用券",
    bonus: (n: number) => `多送 ${n} 张`,
    perTicket: (price: string) => `每张 ${price}`,
  },
  methods: {
    title: "支付方式",
    currency: "以 KRW 结算",
    card: { name: "信用卡 · 借记卡", desc: "韩国国内发行的卡", logo: "卡" },
    naver: { name: "Naver Pay", desc: "在 Naver 应用中快捷支付", logo: "N" },
    kakao: { name: "Kakao Pay", desc: "在 KakaoTalk 中快捷支付", logo: "pay" },
    toss: { name: "Toss Pay", desc: "在 Toss 应用中快捷支付", logo: "toss" },
  },
  paddle: {
    title: "支付方式",
    desc: "银行卡等支付方式将在下一步的 Paddle 支付窗口中选择。",
    currency: (code: string) => `以 ${code} 支付`,
  },
  summary: {
    title: "订单明细",
    bonus: "套餐赠送",
    bonusCount: (n: number) => `+${n} 张`,
    after: "购买后持有",
    count: (n: number) => `${n} 张`,
    total: "应付金额",
    agree: {
      before: "我同意进行支付，并接受",
      terms: "电子商务服务条款",
      between: "和",
      privacy: "隐私政策",
      after: "。",
    },
    payAmount: (amount: string) => `支付 ${amount}`,
    secure: "PortOne 安全支付 · NHN KCP",
    securePaddle: "Paddle 安全支付",
    merchantOfRecord:
      "订单由我们的在线经销商 Paddle.com 处理。Paddle.com 是所有订单的登记商户（Merchant of Record）。",
  },
  pay: {
    button: "支付",
    pending: "支付中…",
    failed: "支付没能完成",
    confirming: "正在确认支付，使用券稍后到账。",
  },
  done: {
    title: "支付完成",
    desc: "使用券购买完成了。",
    label: "使用券",
    unit: "张",
  },
};
