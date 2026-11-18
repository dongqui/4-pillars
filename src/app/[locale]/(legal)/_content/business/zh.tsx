import { COMPANY_INTL as C } from "@/lib/company";
import type { LegalDoc } from "../types";
import { BusinessTable, PhoneLink, type BusinessRow } from "./Table";

const ROWS: BusinessRow[] = [
  ["商号", C.name],
  ["代表人", C.ceo],
  ["营业执照号", C.registrationNumber],
  ["地址", C.address],
  ["开业日期", C.openedOn],
  ["通信销售业备案号", C.mailOrderSalesNumber],
  ["电话", <PhoneLink key="phone" company={C} />],
  ["客服邮箱", C.contactEmail],
];

/** 사업자정보 중국어(간체) 번역본. 줄 구성은 ko 와 같다. */
export const zh: LegalDoc = {
  title: "经营者信息",
  description: "Project Saju 的运营方 Project N 的经营者信息",
  updatedAt: "2026-08-18",
  Body: () => (
    <>
      <BusinessTable rows={ROWS} />
      <p className="mt-6 text-sm text-slate-400">
        营业执照号可在韩国国税厅 Hometax（www.hometax.go.kr）查询、核实。
      </p>
    </>
  ),
};
