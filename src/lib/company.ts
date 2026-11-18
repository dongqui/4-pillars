import type { Locale } from "@/i18n/locales";

/**
 * 사업자 정보 단일 출처. 랜딩 푸터·/business·약관이 모두 여기서만 읽는다.
 * 값은 사업자등록증명원(프로젝트엔, 2026-08-18 발급) 기준 — 등록번호·대표자·소재지는
 * 그대로고 상호만 헤일메리랩스에서 바뀌었다.
 */
export const COMPANY = {
  name: "프로젝트엔",
  ceo: "김동진",
  registrationNumber: "432-33-01882",
  address: "경기도 이천시 경충대로2762번길 29-107, 102-S21호 (관고동)",
  mailOrderSalesNumber: "제2026-경기이천-0577호",
  phone: "070-8095-3631",
  contactEmail: "projectn.contact@gmail.com",
  openedOn: "2026-08-05",
} as const;

export type Company = { readonly [K in keyof typeof COMPANY]: string };

/**
 * 한국어 밖 화면에 내는 표기. 같은 사업자의 **로마자 표기**다 — 한글을 못 읽는 사람이
 * 상호·주소를 옮겨 적을 수 있어야 한다(일본 特定商取引法 표기, Paddle 심사도 로마자를 본다).
 * 등록번호·메일·개업일은 `COMPANY` 에서 그대로 온다; 전화는 국가번호를 붙였고 `tel:` 에 그대로 쓸 수 있는 꼴이다.
 * 통신판매업 신고번호의 지역명도 로마자로 옮겼다(조회는 사업자등록번호로 한다).
 */
export const COMPANY_INTL: Company = {
  ...COMPANY,
  name: "Project N",
  ceo: "Dongjin Kim",
  address: "102-S21, 29-107 Gyeongchung-daero 2762beon-gil, Icheon-si, Gyeonggi-do, Republic of Korea",
  mailOrderSalesNumber: "2026-Gyeonggi-Icheon-0577",
  phone: "+82-70-8095-3631",
};

/** 그 언어 화면에 내는 사업자 표기. ko 만 한글 원문이다. */
export function companyFor(locale: Locale): Company {
  return locale === "ko" ? COMPANY : COMPANY_INTL;
}
