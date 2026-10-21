import type { ko } from "./ko";

export const ja: typeof ko = {
  kinds: {
    error: {
      title: "不具合の報告",
      desc: "問題が起きたサービスを選んで、状況を教えてください。",
      picker: "問題が起きたサービス",
      textLabel: "詳しい説明",
      placeholder: "どの画面で、どんな問題があったかを書いてください。",
      submit: "送信する",
      sentTitle: "受け付けました",
      sentDesc: "確認のうえ、登録のメールアドレスにお返事します。",
    },
    feedback: {
      title: "フィードバックを送る",
      desc: "よかった点も、物足りなかった点も、なんでもお聞かせください。",
      picker: null,
      textLabel: "内容",
      placeholder: "自由に書いてください。",
      submit: "フィードバックを送る",
      sentTitle: "ありがとうございます",
      sentDesc: "いただいたご意見はサービス改善の参考にします。",
    },
    refund: {
      title: "チケットの返金",
      desc: "返金する決済を選んでください。",
      picker: "返金できるチケット",
      textLabel: "補足（任意）",
      placeholder: "必要なら状況を書き添えてください。",
      submit: "返金を受ける",
      sentTitle: "返金が完了しました",
      sentDesc: null,
    },
  },
  refundReasons: ["誤って決済した", "結果が表示されない", "内容が期待と違った", "その他"],
  refund: {
    policy: [
      "決済日から7日以内で、未使用のチケットのみ返金できます。",
      "使った枚数は1枚1,000ウォンで計算し、ボーナス分は返金されません。",
    ],
    reason: "返金の理由",
    button: (amount: string | null) => (amount === null ? "返金を受ける" : `${amount} の返金を受ける`),
    pendingTitle: "返金を受け付けました",
    sentDesc: (amount: string, pending: boolean) =>
      pending
        ? "返金を受け付けました。処理に時間がかかることがあります。"
        : `${amount} がお支払いの方法に戻ります。カード会社によって3〜7日かかります。`,
    balance: (n: number) => `残りのチケット ${n}枚`,
    noRefundable: "いま返金できるチケットはありません",
  },
  option: {
    report: "レポート",
    match: "相性",
    consult: "相談",
    flow: (year: number | null) => (year === null ? "一年の流れ" : `${year}年の流れ`),
    map: "関係マップ",
    other: "その他",
    otherSub: "一覧にない問題",
    deleted: "削除された項目",
    untitledConsult: "無題の相談",
    pair: (a: string, b: string) => `${a} × ${b}`,
    purchase: (tickets: string, amount: string) => `${tickets} · ${amount}`,
    refundSub: (remaining: number, amount: string) => `残り${remaining}枚 → ${amount} 返金`,
  },
  date: {
    today: "今日",
    yesterday: "昨日",
    monthDay: (m: number, d: number) => `${m}月${d}日`,
  },
  fail: "送信できませんでした。しばらくしてからもう一度お試しください。",
  loadFailed: "一覧を読み込めませんでした。",
  retry: "再試行",
  sending: "送信中…",
  ok: "OK",
  close: "閉じる",
};
