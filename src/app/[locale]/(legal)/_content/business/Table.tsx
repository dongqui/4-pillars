import type { ReactNode } from "react";
import type { Company } from "@/lib/company";

/** 라벨·값 한 줄. 값은 링크가 들어갈 수 있어 ReactNode 다. */
export type BusinessRow = [label: string, value: ReactNode];

/**
 * 전화번호만 tel 링크다. 루트 레이아웃에서 브라우저 자동 전화번호 인식을 껐기 때문에
 * (사업자등록번호를 전화번호로 오인해 하이드레이션을 깼다) 걸어줄 링크는 우리가 건다.
 */
export function PhoneLink({ company }: { company: Company }) {
  return (
    <a href={`tel:${company.phone}`} className="underline underline-offset-2">
      {company.phone}
    </a>
  );
}

/** 사업자정보 표. 네 언어가 같은 표를 쓰고 줄만 다르다(ja 는 特定商取引法 항목). */
export function BusinessTable({ rows }: { rows: BusinessRow[] }) {
  return (
    <table className="w-full text-[15px] border-collapse">
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} className="border-b border-slate-100 align-top">
            <th className="text-left font-medium text-slate-500 py-3 pr-4 w-[140px] whitespace-nowrap">
              {label}
            </th>
            <td className="py-3 text-slate-800">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
