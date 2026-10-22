import type { ko } from "./ko";

export const ja: typeof ko = {
  meta: { title: "ホーム" },
  header: {
    tickets: (n: number) => `チケット${n}枚`,
  },
  limit: "プロフィールがいっぱいです。ひとつ削除すると新しく保存できます。",
  empty: {
    title: "まだキャラクターがありません",
    desc: "生年月日時を入力すると、60種類の中からあなたの1枚が届きます。",
    cta: "キャラクターを見る",
  },
  identity: {
    noCharacter: "キャラクターを作れません",
    addShort: "追加",
    add: "プロフィール追加",
    addNew: "新しいプロフィールを追加",
    full: "プロフィールがいっぱいです",
    pickAria: "命式を選ぶ",
    deleteAria: (name: string) => `${name}のプロフィールを削除`,
    cannotTitle: "このプロフィールではキャラクターを作れません",
    cannotDesc: "保存された生年月日が計算できる範囲(1900〜2050年)の外です。",
  },
  remove: {
    title: (name: string) => `${name}のプロフィールを削除しますか?`,
    note: "一覧から消えます。この命式で見た相性の結果は残ります。チケットで開いた全体レポートは、もう一度開く必要があります。元に戻せません。",
    gone: "すでに削除されたプロフィールです。再読み込みしてください。",
    failed: "プロフィールを削除できませんでした。しばらくしてからもう一度お試しください。",
    offline: "接続が切れました。もう一度お試しください。",
    cancel: "キャンセル",
    confirm: "削除",
    pending: "削除しています...",
  },
  explore: {
    partlyFree: (price: string) => `${price} · 一部無料`,
    free: "無料",
    report: {
      eyebrow: "自分をもっと深く",
      title: "レポート",
      desc: "気質や考え方、感情の動きまで、もっと深く見てみましょう。",
      cta: "レポートを見る →",
    },
    flow: {
      eyebrow: "一年の自分",
      title: "一年の流れ",
      desc: "気になる年を選んで、その年の大きな流れから月ごとの変化まで。",
      cta: "流れを見る →",
    },
    consult: {
      eyebrow: "もう少し聞きたいとき",
      title: "お悩み相談",
      desc: "あなたの命式をもとに、今気になっていることを話してみましょう。",
      cta: "相談をはじめる →",
    },
    map: {
      eyebrow: "人の中の自分",
      title: "関係マップ",
      desc: "まわりの人は、あなたにとってどんな役割でしょう?",
      cta: "人を追加する →",
    },
    match: {
      eyebrow: "二人の関係",
      title: "相性",
      desc: "ある人とあなたの関係をくわしく見てみましょう。",
      cta: "相性を見る →",
    },
  },
};
