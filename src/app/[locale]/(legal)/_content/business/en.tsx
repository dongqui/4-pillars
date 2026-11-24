import { COMPANY_INTL as C } from "@/lib/company";
import type { LegalDoc } from "../types";
import { BusinessTable, PhoneLink, type BusinessRow } from "./Table";

const ROWS: BusinessRow[] = [
  ["Business name", C.name],
  ["Representative", C.ceo],
  ["Business registration number", C.registrationNumber],
  ["Address", C.address],
  ["Date of establishment", C.openedOn],
  ["Mail-order sales registration number", C.mailOrderSalesNumber],
  ["Phone", <PhoneLink key="phone" company={C} />],
  ["Customer inquiries", C.contactEmail],
];

/** 사업자정보 영어 번역본. 줄 구성은 ko 와 같다. */
export const en: LegalDoc = {
  title: "Business Information",
  description: "Business information for Project N, the operator of Project Saju",
  updatedAt: "2026-11-18",
  Body: () => (
    <>
      <BusinessTable rows={ROWS} />
      <p className="mt-6 text-sm text-slate-400">
        The business registration number can be looked up on Hometax (www.hometax.go.kr), the
        Korean National Tax Service website.
      </p>
    </>
  ),
};
