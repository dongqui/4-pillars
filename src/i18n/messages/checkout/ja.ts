import type { ko } from "./ko";

export const ja: typeof ko = {
  title: "チケットの購入",
  balance: (n: number) => `いま${n}枚あります`,
  preparing: {
    title: "決済を準備しています",
    desc: "まもなく決済手段をご用意します。少しお待ちください。",
  },
  refundNote:
    "未使用のチケットは決済日から7日以内に全額返金できます。使用済みのチケットは返金できません。",
  packages: {
    title: "購入するチケット",
    bonus: (n: number) => `+${n}枚おまけ`,
    perTicket: (price: string) => `1枚あたり ${price}`,
  },
  methods: {
    title: "決済手段",
    currency: "KRW決済",
    card: { name: "クレジット · デビットカード", desc: "韓国国内カード決済", logo: "カード" },
    naver: { name: "NAVER Pay", desc: "NAVERアプリでかんたん決済", logo: "N" },
    kakao: { name: "Kakao Pay", desc: "カカオトークでかんたん決済", logo: "pay" },
    toss: { name: "Toss Pay", desc: "Tossアプリでかんたん決済", logo: "toss" },
  },
  paddle: {
    title: "お支払い方法",
    desc: "カードなどのお支払い方法は、次の Paddle 決済画面で選べます。",
    currency: (code: string) => `${code} 決済`,
  },
  summary: {
    title: "ご注文内容",
    bonus: "セットボーナス",
    bonusCount: (n: number) => `+${n}枚`,
    after: "購入後の保有数",
    count: (n: number) => `${n}枚`,
    total: "お支払い金額",
    agree: {
      before: "決済の実行、",
      terms: "電子商取引利用規約",
      between: "、",
      privacy: "プライバシーポリシー",
      after: "に同意します。",
    },
    payAmount: (amount: string) => `${amount} を支払う`,
    secure: "PortOne セキュア決済 · NHN KCP",
    securePaddle: "Paddle セキュア決済",
    merchantOfRecord:
      "ご注文はオンライン再販業者 Paddle.com が処理します。Paddle.com がすべてのご注文の販売者(Merchant of Record)です。",
  },
  pay: {
    button: "支払う",
    pending: "決済中…",
    failed: "決済を進められませんでした",
    confirming: "決済を確認しています。まもなくチケットが追加されます。",
  },
  done: {
    title: "決済完了",
    desc: "チケットの購入が完了しました。",
    label: "チケット",
    unit: "枚",
  },
};
