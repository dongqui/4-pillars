import { COMPANY } from "@/lib/company";
import type { LegalDoc } from "../types";
import { BusinessTable, PhoneLink, type BusinessRow } from "./Table";

const ROWS: BusinessRow[] = [
  ["상호", COMPANY.name],
  ["대표자", COMPANY.ceo],
  ["사업자등록번호", COMPANY.registrationNumber],
  ["주소", COMPANY.address],
  ["개업일", COMPANY.openedOn],
  ["통신판매업 신고번호", COMPANY.mailOrderSalesNumber],
  ["전화번호", <PhoneLink key="phone" company={COMPANY} />],
  ["고객문의", COMPANY.contactEmail],
];

/** 사업자정보 원문 — 전자상거래법의 통신판매업자 표시 항목. */
export const ko: LegalDoc = {
  title: "사업자정보",
  description: "프로젝트엔 사업자 정보",
  updatedAt: "2026-08-18",
  Body: () => (
    <>
      <BusinessTable rows={ROWS} />
      <p className="mt-6 text-sm text-slate-400">
        사업자등록번호는 국세청 홈택스(www.hometax.go.kr)에서 조회·확인할 수 있습니다.
      </p>
    </>
  ),
};
