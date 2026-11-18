import { describe, it, expect } from "vitest";
import { COMPANY, COMPANY_INTL, companyFor } from "./company";

describe("companyFor", () => {
  it("ko 는 등록증의 한글 표기 그대로", () => {
    expect(companyFor("ko")).toBe(COMPANY);
  });

  it("나머지 언어는 로마자 표기 — 한글이 한 글자도 없다", () => {
    for (const l of ["ja", "en", "zh"] as const) {
      expect(companyFor(l)).toBe(COMPANY_INTL);
    }
    expect(Object.values(COMPANY_INTL).join(" ")).not.toMatch(/\p{Script=Hangul}/u);
  });

  it("등록번호·메일·개업일은 같은 값이다 — 표기만 다르고 같은 사업자다", () => {
    expect(COMPANY_INTL.registrationNumber).toBe(COMPANY.registrationNumber);
    expect(COMPANY_INTL.contactEmail).toBe(COMPANY.contactEmail);
    expect(COMPANY_INTL.openedOn).toBe(COMPANY.openedOn);
  });

  it("국제 전화 표기는 같은 번호에 국가번호를 붙인 것", () => {
    expect(COMPANY_INTL.phone.replace(/\D/g, "")).toBe(`82${COMPANY.phone.replace(/\D/g, "").slice(1)}`);
  });
});
