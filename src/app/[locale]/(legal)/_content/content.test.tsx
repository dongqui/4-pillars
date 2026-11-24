import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LOCALES, type Locale } from "@/i18n/locales";
import { COMPANY } from "@/lib/company";
import { t as menu } from "@/i18n/messages/menu";
import { unitPrice } from "@/lib/payments/pricing";
import { REFUND_WINDOW_DAYS } from "@/lib/payments/refund";
import { formatDigits } from "@/lib/payments/currency";
import type { LegalDocs } from "./types";
import { TERMS } from "./terms";
import { PRIVACY } from "./privacy";
import { REFUND } from "./refund";
import { BUSINESS } from "./business";

const DOCS: Record<string, LegalDocs> = { terms: TERMS, privacy: PRIVACY, refund: REFUND, business: BUSINESS };
const TRANSLATED = ["ja", "en", "zh"] as const;
const HANGUL = /\p{Script=Hangul}/u;

const html = (docs: LegalDocs, l: Locale): string => {
  const { Body } = docs[l];
  return renderToStaticMarkup(<Body />);
};
const count = (s: string, tag: string): number => s.split(`<${tag}`).length - 1;

describe("법률 문서 — 네 문서 × 네 언어", () => {
  it("전부 렌더되고 제목·설명·개정일이 있다", () => {
    for (const [name, docs] of Object.entries(DOCS)) {
      for (const l of LOCALES) {
        const d = docs[l];
        expect(d.title, `${name}/${l}`).not.toBe("");
        expect(d.description, `${name}/${l}`).not.toBe("");
        expect(d.updatedAt, `${name}/${l}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(html(docs, l).length, `${name}/${l}`).toBeGreaterThan(300);
      }
    }
  });

  it("번역본에는 한글이 한 글자도 없다 — 사업자 표기도 로마자다", () => {
    for (const [name, docs] of Object.entries(DOCS)) {
      for (const l of TRANSLATED) {
        const d = docs[l];
        expect(`${d.title} ${d.description} ${html(docs, l)}`, `${name}/${l}`).not.toMatch(HANGUL);
      }
    }
  });

  it("번역본은 원문과 같은 뼈대다 — 조·항목 수가 같다", () => {
    for (const name of ["terms", "privacy", "refund"]) {
      const base = html(DOCS[name], "ko");
      for (const l of TRANSLATED) {
        const h = html(DOCS[name], l);
        for (const tag of ["h2", "li", "p", "strong"]) {
          expect(count(h, tag), `${name}/${l} <${tag}>`).toBe(count(base, tag));
        }
      }
    }
  });

  it("번역본도 원문의 개정일을 따른다", () => {
    for (const name of ["terms", "privacy", "refund"]) {
      for (const l of TRANSLATED) expect(DOCS[name][l].updatedAt, `${name}/${l}`).toBe(DOCS[name].ko.updatedAt);
    }
  });

  it("네 언어 모두 문의 메일을 싣는다", () => {
    for (const [name, docs] of Object.entries(DOCS)) {
      for (const l of LOCALES) expect(html(docs, l), `${name}/${l}`).toContain(COMPANY.contactEmail);
    }
  });
});

describe("약관", () => {
  it("ko — 청약철회 제한과 회사 귀책 환불 예외를 고지한다 (제5조는 그대로)", () => {
    const h = html(TERMS, "ko");
    for (const s of ["청약철회", "즉시 제공", "회사의 귀책", "제17조 제2항 제5호"]) expect(h).toContain(s);
  });

  it("네 언어 모두 원화 밖 결제의 판매자가 Paddle 임을 밝힌다", () => {
    for (const l of LOCALES) {
      const h = html(TERMS, l);
      expect(h, l).toContain("Paddle.com");
      expect(h, l).toContain("Merchant of Record");
      expect(h, l).toContain("PortOne");
    }
  });

  it("네 언어 모두 회사 귀책이면 전액 환불임을 밝힌다", () => {
    const FAULT: Record<Locale, string[]> = {
      ko: ["회사의 귀책사유", "전액 환불"],
      ja: ["当社の責めに帰すべき事由", "全額を返金"],
      en: ["attributable to the Company", "refunds the full amount"],
      zh: ["本公司的责任", "全额退款"],
    };
    for (const l of LOCALES) for (const s of FAULT[l]) expect(html(TERMS, l), `${l}/${s}`).toContain(s);
  });

  it("번역본은 준거법이 대한민국임을 유지한다", () => {
    expect(html(TERMS, "ja")).toContain("大韓民国の法律");
    expect(html(TERMS, "en")).toContain("laws of the Republic of Korea");
    expect(html(TERMS, "zh")).toContain("大韩民国法律");
  });
});

describe("개인정보처리방침", () => {
  it("네 언어 모두 위탁처를 빠짐없이 적는다", () => {
    for (const l of LOCALES) {
      const h = html(PRIVACY, l);
      for (const s of ["PortOne", "Paddle", "Neon", "Upstash", "LINE", "Google", "Vercel", "DeepSeek"]) {
        expect(h, `${l}/${s}`).toContain(s);
      }
    }
  });

  it("ko — 수집 항목·위탁을 고지한다", () => {
    const h = html(PRIVACY, "ko");
    for (const s of ["수집", "위탁", "생년월일시"]) expect(h).toContain(s);
  });
});

describe("환불정책", () => {
  /** 그 언어가 기한·한 장 가격 셋·회사 귀책을 적는 말. "7" 만 보면 "제17조" 에도 걸린다. */
  const RULES: Record<Locale, string[]> = {
    ko: ["결제일로부터 7일 이내", "1,000원 · 150엔 · 1달러", "귀책사유", "전액 환불"],
    ja: ["決済日から7日以内", "1,000ウォン・150円・1米ドル", "当社の責めに帰すべき事由", "全額を返金"],
    en: ["within 7 days of the payment date", "KRW 1,000, JPY 150 or USD 1.00", "attributable to the Company", "full amount is refunded"],
    zh: ["自付款日起 7 天内", "1,000 韩元、150 日元、1 美元", "因本公司责任", "全额退款"],
  };

  it("네 언어 모두 7일 기한·한 장 가격 셋·회사 귀책 전액 환불·결제 대행 둘을 적는다", () => {
    for (const l of LOCALES) {
      const h = html(REFUND, l);
      for (const s of [...RULES[l], "Paddle.com", "PortOne"]) expect(h, `${l}/${s}`).toContain(s);
    }
  });

  it("문서의 숫자는 환불 계산이 실제로 쓰는 값이다 — 가격표나 기한을 바꾸면 이 문서도 같이 바꾼다", () => {
    // 환불액 = 결제액 − 쓴 장수 × unitPrice(통화). 문서가 적은 "한 장 가격" 이 그 값과 어긋나면 약속과 계산이 달라진다.
    const krw = formatDigits(unitPrice("KRW"), "KRW");
    const jpy = formatDigits(unitPrice("JPY"), "JPY");
    const usd = formatDigits(unitPrice("USD"), "USD"); // "1.00"
    const usdWhole = usd.replace(/\.00$/, ""); // 문장 안에서는 "1달러"
    const days = REFUND_WINDOW_DAYS;
    const EXPECT: Record<Locale, string[]> = {
      ko: [`${krw}원 · ${jpy}엔 · ${usdWhole}달러`, `결제일로부터 ${days}일 이내`],
      ja: [`${krw}ウォン・${jpy}円・${usdWhole}米ドル`, `決済日から${days}日以内`],
      en: [`KRW ${krw}, JPY ${jpy} or USD ${usd}`, `within ${days} days of the payment date`],
      zh: [`${krw} 韩元、${jpy} 日元、${usdWhole} 美元`, `自付款日起 ${days} 天内`],
    };
    for (const l of LOCALES) for (const s of EXPECT[l]) expect(html(REFUND, l), `${l}/${s}`).toContain(s);
  });

  it("ko — 화면이 말하는 규칙과 같은 말을 한다", () => {
    const h = html(REFUND, "ko");
    for (const s of ["결제일로부터 7일 이내", "사용하지 않은 이용권", "보너스", "귀책사유"]) {
      expect(h).toContain(s);
    }
  });

  it("신청 경로는 그 언어 메뉴의 실제 이름이다", () => {
    for (const l of LOCALES) expect(html(REFUND, l), l).toContain(menu(l).support.refund);
  });
});

describe("사업자정보", () => {
  it("ko — 법정 표시 항목이 있다", () => {
    const h = html(BUSINESS, "ko");
    for (const s of ["프로젝트엔", "432-33-01882", "김동진", "제2026-경기이천-0577호", "070-8095-3631"]) {
      expect(h).toContain(s);
    }
  });

  it("ja — 特定商取引法 의 표시 항목 열하나", () => {
    expect(BUSINESS.ja.title).toBe("特定商取引法に基づく表記");
    const h = html(BUSINESS, "ja");
    for (const s of [
      "販売業者",
      "運営統括責任者",
      "所在地",
      "電話番号",
      "メールアドレス",
      "販売価格",
      "商品代金以外の必要料金",
      "支払方法",
      "支払時期",
      "商品の引渡時期",
      "返品・キャンセル",
    ]) {
      expect(h, s).toContain(`>${s}</th>`);
    }
    expect(h).toContain('href="/ja/refund"');
    expect(h).toContain("Paddle.com");
  });

  it("번역본은 등록번호와 국제 전화 표기를 싣는다", () => {
    for (const l of TRANSLATED) {
      const h = html(BUSINESS, l);
      expect(h, l).toContain("Project N");
      expect(h, l).toContain("432-33-01882");
      expect(h, l).toContain("tel:+82-70-8095-3631");
    }
  });
});
