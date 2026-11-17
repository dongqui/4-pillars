import type { Currency } from "@/lib/payments/currency";
/**
 * 고객 문의(오류 · 피드백 · 환불) 의 공용 타입과 순수 함수.
 *
 * 클라이언트(SupportDialog)와 서버(store · handler)가 같이 import 한다 — 그래서 여기에는
 * db·redis 처럼 서버에서만 도는 것을 들이지 않는다. 화면 문구도 없다 — 와이어에는 코드와
 * 재료만 싣고 문구는 화면(i18n/messages/support)이 조립한다. 운영자용 한국어 라벨은 label.ts.
 *
 * 배열에서 타입을 파생시키는 이유는 TICKET_PACKAGE_IDS 와 같다: 배열과 유니온을 따로
 * 적으면 한쪽만 고쳐도 컴파일이 통과해 zod 검증과 타입이 조용히 어긋난다.
 */
export const SUPPORT_KINDS = ["error", "feedback", "refund"] as const;
export type SupportKind = (typeof SUPPORT_KINDS)[number];

/** support_tickets.target_kind 의 CHECK 와 같은 목록이다(0050). */
export const TARGET_KINDS = [
  "full_report",
  "compatibility",
  "consultation",
  "yearly_flow",
  "map",
  "other",
] as const;
export type TargetKind = (typeof TARGET_KINDS)[number];

/**
 * 환불 사유의 정식 값. DB 에는 CHECK 가 없다 — 이 목록이 유일한 검증이다.
 * 값은 한국어 그대로 저장·전송하고, 화면은 support 사전의 같은 순서 배열로 표시한다 (스펙 §3).
 */
export const REFUND_REASONS = [
  "실수로 결제했어요",
  "결과가 나오지 않아요",
  "내용이 기대와 달라요",
  "기타",
] as const;
export type RefundReason = (typeof REFUND_REASONS)[number];

export const BODY_MAX = 4000;

export interface ServiceTarget {
  kind: TargetKind;
  /** "기타" 만 null 이다. */
  ref: string | null;
}

/** 목록 한 줄의 재료. 조인 대상이 지워졌으면 이름이 null — 화면이 "삭제된 항목" 을 붙인다. */
export type ServiceDetail =
  | { kind: "full_report"; profileName: string | null }
  | { kind: "compatibility"; names: readonly [string, string] | null }
  | { kind: "consultation"; title: string | null; deleted: boolean }
  | { kind: "yearly_flow"; year: number | null; profileName: string | null }
  | { kind: "map"; centerName: string }
  | { kind: "other" };

/** 오류 문의의 "문제가 생긴 서비스" 한 줄. */
export interface ServiceOption {
  target: ServiceTarget;
  detail: ServiceDetail;
  /** ISO 문자열. "기타" 는 null. */
  createdAt: string | null;
}

/** 환불 요청의 "환불 가능한 결제" 한 줄. 서버가 isRefundable 로 거른 것만 내려온다. */
export interface PurchaseOption {
  purchaseId: string;
  paymentId: string;
  /** 적립 장수(보너스 포함). 모르는 옛 상품은 null. */
  tickets: number | null;
  /** 결제액. 통화 최소 단위다(원·엔·센트). */
  amount: number;
  /** amount·refundAmount 의 단위. 그 결제가 실제로 청구된 통화다 — 지금 화면의 언어와 무관하다. */
  currency: Currency;
  /** 아직 안 쓴 장수 — 전부 회수된다. */
  remaining: number;
  /** 지금 환불받을 금액(같은 통화). 서버가 계산한 표시용이다 — 실행 때 다시 계산한다. */
  refundAmount: number;
  createdAt: string;
}

export type SupportOptions =
  | { kind: "error"; items: ServiceOption[] }
  | { kind: "refund"; items: PurchaseOption[]; balance: number };

export const OTHER_OPTION: ServiceOption = {
  target: { kind: "other", ref: null },
  detail: { kind: "other" },
  createdAt: null,
};

export function serviceKey(t: ServiceTarget): string {
  return `${t.kind}:${t.ref ?? ""}`;
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** KST 기준 자정의 epoch ms. 사용자가 보는 "오늘" 은 서버 시간대가 아니라 한국 날짜다. */
function kstDay(d: Date): { start: number; month: number; date: number } {
  const k = new Date(d.getTime() + KST_OFFSET_MS);
  return {
    start: Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()),
    month: k.getUTCMonth() + 1,
    date: k.getUTCDate(),
  };
}

export type OptionDate = { kind: "today" } | { kind: "yesterday" } | { kind: "date"; month: number; date: number };

/** 목록 오른쪽 메타의 재료: 오늘 / 어제 / 월·일. 문구는 화면이 붙인다. 날짜가 없으면(기타) null. */
export function optionDateParts(iso: string | null, now: Date): OptionDate | null {
  if (iso === null) return null;
  const a = kstDay(new Date(iso));
  const b = kstDay(now);
  const diff = Math.round((b.start - a.start) / DAY_MS);
  if (diff === 0) return { kind: "today" };
  if (diff === 1) return { kind: "yesterday" };
  return { kind: "date", month: a.month, date: a.date };
}

/**
 * 보내기 버튼 활성 조건 — 시안의 `ready` 그대로. 서버 검증(handler 의 zod)과 같은 판단이어야
 * 한다: 버튼은 켜졌는데 400 이 오면 사용자는 무엇이 틀렸는지 알 길이 없다.
 */
export function canSubmit(
  kind: SupportKind,
  s: { pick: string | null; reason: RefundReason | null; text: string },
): boolean {
  const hasText = s.text.trim().length > 0;
  if (kind === "error") return s.pick !== null && hasText;
  if (kind === "refund") return s.pick !== null && s.reason !== null;
  return hasText;
}
