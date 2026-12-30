import { COMPANY_INTL as C } from "@/lib/company";
import { localePath } from "@/i18n/path";
import type { LegalDoc } from "../types";
import { BusinessTable, PhoneLink, type BusinessRow } from "./Table";

/**
 * 일본 特定商取引法(통신판매)의 표시 항목 열하나. 같은 주소(/business)가 일본어에서는 이 표기다.
 * 판매자(Merchant of Record)는 Paddle 이지만 서비스를 운영하는 쪽의 정보를 적고, 결제는 Paddle 이
 * 대행한다고 밝힌다 — 누구 이름으로 적을지는 법적으로 갈리는 자리라 공개 전 검토 대상이다(P6 스펙 §7).
 */
const ROWS: BusinessRow[] = [
  ["販売業者", C.name],
  ["運営統括責任者", C.ceo],
  ["所在地", C.address],
  ["電話番号", <PhoneLink key="phone" company={C} />],
  ["メールアドレス", <a key="mail" href={`mailto:${C.contactEmail}`}>{C.contactEmail}</a>],
  ["販売価格", "各チケットの購入ページに表示する金額（消費税込み）"],
  ["商品代金以外の必要料金", "インターネット接続料金・通信料金はお客様のご負担となります。"],
  [
    "支払方法",
    "クレジットカードなど、決済画面に表示される方法。決済は当社のオンライン再販売業者 Paddle.com が販売者（Merchant of Record）として処理します。",
  ],
  ["支払時期", "購入手続きの完了時に、直ちにお支払いが確定します。"],
  ["商品の引渡時期", "決済完了後、直ちにチケットを付与します。チケットを使用すると、レポートなどがすぐに閲覧できます。"],
  [
    "返品・キャンセル",
    <span key="refund">
      デジタルコンテンツの性質上、使用済みのチケットは返金できません。未使用のチケットは決済日から7日以内に返金できます。詳しくは
      <a href={localePath("ja", "/refund")}>返金ポリシー</a>をご覧ください。
    </span>,
  ],
];

export const ja: LegalDoc = {
  title: "特定商取引法に基づく表記",
  description: "Project Saju の特定商取引法に基づく表記",
  updatedAt: "2026-11-18",
  standalone: true,
  Body: () => (
    <>
      <BusinessTable rows={ROWS} />
      <p className="mt-6 text-sm text-slate-400">
        当社は大韓民国の事業者です（事業者登録番号 {C.registrationNumber}、通信販売業届出番号{" "}
        {C.mailOrderSalesNumber}）。
      </p>
    </>
  ),
};
