import type { ko } from "./ko";

export const ja: typeof ko = {
  hero: {
    badge: "四柱を、自分を知る言葉に",
    title1: "あなたは",
    title2: "どんな人ですか？",
    lead: "一度に全部わからなくていい。知りたいことから、ひとつずつ。",
    pricing: { before: "キャラクターは", free: "無料", middle: "。もっと深く見たいものだけ", after: "。" },
    perTicket: (price: string) => `1件 ${price}`,
    ctaNew: "レポートをつくる",
    ctaMine: "レポートを見る",
    welcomeBack: (name: string) => `${name}さん、おかえりなさい — 前回の命式が保存されています。`,
  },
  preview: {
    meta: "ユウ · 新暦 1993.06.14 04:30 · 甲子日柱",
    headline: "外では静かでも、自分の基準と負けん気をしっかり持つ人",
    sub: "人とはうまくやれるけれど、ひとりで考えを整理する時間が欠かせないタイプ。",
    chips: ["慎重な観察者", "自分で決める", "強い責任感"],
    sectionNo: "01 · 核となる性格",
    sectionTitle: "そう見えるのには理由があります",
    noteTitle: "慎重な観察者",
    noteBody:
      "甲木の日干が子水の上に座る構造なので、動く前に状況を長く見つめます。言葉より判断が先に来る理由です。",
  },
  character: {
    title1: "60通りの中から、",
    title2: "自分に似た一枚",
    body: "生まれた日をもとにできる60の基本の組み合わせを、Project Saju の言葉で読み解きます。持って生まれた気質と強み、見落としやすい面まで一枚に。",
    cta: "自分のキャラクターを見る",
  },
  cardStack: {
    oneOf: (n: number) => `${n}通りの中の一枚`,
  },
  menu: {
    title: (price: string) => `無料ではじめて、ひとつずつ ${price}`,
    lead: "キャラクターは無料。サブスクもパッケージもなく、知りたいものだけひとつずつ開けます。",
    note: "開いた内容はいつでも見返せます。",
  },
  catalog: {
    character: { title: "マイキャラクター", desc: "60通りの中で、自分はどんな人か。" },
    full_report: {
      title: "性格レポート",
      desc: "気質と考え方、強みと伸ばしどころ。決め方や合う環境まで一度に開きます。",
    },
    compatibility: { title: "二人の相性", desc: "ひとつの関係をじっくり見つめます。" },
    consultation: {
      title: "お悩み相談",
      desc: "自分の命式をもとに、いま気になっていることを話してみましょう。",
    },
    yearly_flow: {
      title: "一年の流れ",
      desc: "気になる年を選んで、その年の大きな流れから月ごとの変化まで。",
    },
  },
  trust: {
    title: "解釈の基準",
    lead: "計算は正確に、解釈はやさしく。",
    badges: [
      { title: "伝統の命理学にもとづく", desc: "長く受け継がれてきた命理の構造をもとに見ます。" },
      { title: "正確な万年暦の計算", desc: "出生情報を基準どおりに正確に計算します。" },
      { title: "根拠をたどる解釈", desc: "結論だけでなく、なぜそう読むのかも一緒に示します。" },
    ],
  },
  footer: {
    title1: "自分を知る",
    title2: "最初の一歩から",
    lead: "生年月日を入れるだけで、まずキャラクターがわかります。無料です。",
    ctaNew: "はじめる",
    ctaMine: "マイ四柱を見る",
    company: {
      ceo: "代表",
      registration: "事業者登録番号",
      mailOrder: "通信販売業届出",
      phone: "電話",
      contact: "お問い合わせ",
    },
    tagline: "四柱を、自分を知る言葉に。",
  },
  nav: {
    login: "ログイン",
    start: "はじめる",
    mySaju: "マイ四柱を見る",
  },
};
