import type { ko } from "./ko";

export const ja: typeof ko = {
  errors: {
    serverError: "サーバーでエラーが起きました",
    invalidJson: "リクエスト本文が正しいJSONではありません",
    unauthenticated: "ログインが必要です",
    badRequest: "リクエストを確認してください",
    invalidRequest: "正しくないリクエストです",
    invalidFormat: "リクエストの形式が正しくありません",
    checkInput: "入力内容を確認してください",
    retryLater: "しばらくしてからもう一度お試しください",
    notFound: "項目が見つかりません",
    targetNotFound: "対象が見つかりません",

    profileNotFound: "プロフィールが見つかりません",
    limit: (max: number) => `プロフィールは最大${max}件まで保存できます`,
    counterpartLimit: (max: number) => `保存していない相手は最大${max}人までです`,
    checkBirth: "生年月日時を確認してください",
    checkNameBirth: "お名前と生年月日を確認してください",
    invalidDate: "実在する日付か確認してください",
    invalidYear: "選べない年です",
    alreadyDeleted: "すでに削除された人です",
    pickAnother: "別の人を選んでください",
    needSajuFirst: "先に命式の情報を入力してください",

    mapNotFound: "マップが見つかりません",
    mapOwnerOnly: "マップの持ち主だけが削除できます",
    mapPeopleLimit: (max: number) => `一つのマップには最大${max}人まで追加できます`,

    consultNotFound: "相談が見つかりません",
    questionLength: "質問は1文字以上1000文字以内で入力してください",
    consultBirthInvalid: "この生年月日では相談を開けません",
    consultContinueInvalid: "この生年月日では相談を続けられません",
    consultClosed: "この相談はすでに終了しています",
    consultStartFailed: "相談を始められませんでした",
    replyFailed: "返答を受け取れませんでした",
    consultRaced: "別の場所で先に会話が進みました。再読み込みしてもう一度お試しください。",

    flowNotFound: "流れが見つかりません",
    flow_v2_disabled: "いまこの機能は使えません",
    flow_v2_pending_busy: "すでに作成中です。しばらくしてからご確認ください",
    flow_v2_not_applicable: "この流れには使えないリクエストです",

    insufficientTickets: "チケットが足りません",
    paymentPreparing: "決済を準備しています",
    paymentNotConfirmed: "決済を確認できませんでした",
    orderNotFound: "注文が見つかりません",
    emailMissing: "メールアドレスの情報がありません。もう一度ログインしてください",
    notRefundable: "返金できない決済です",
    refundUnavailable: "いまは返金を処理できません",
    refundDuplicate: "すでに受け付けた返金依頼があります",

    sajuInvalid: "生年月日時を確認してください",
    generationFailed: "解釈を作れませんでした",
  },
};
