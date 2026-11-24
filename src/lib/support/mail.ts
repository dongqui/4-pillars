import type { Provider } from "@/lib/payments/market";
import type { RefundReason, SupportKind } from "./types";

/** 운영자 메일의 이름 폴백 — 메일은 한국어 고정이다. */
export const NO_NAME = "이름 없음";

export interface SupportMail {
  subject: string;
  text: string;
  /** 사용자 이메일. 없으면 null — 옛 가입자는 이메일이 비어 있을 수 있다. */
  replyTo: string | null;
}

export interface SupportMailInput {
  ticketId: string;
  createdAt: string;
  kind: SupportKind;
  userId: string;
  userName: string;
  email: string | null;
  targetLabel: string | null;
  paymentId: string | null;
  refundReason: RefundReason | null;
  /** 통화 표기까지 끝난 환불액("3,000원"·"$5.50"). 메일은 금액의 단위를 모른다. */
  refundAmountLabel?: string | null;
  refundFailed?: boolean;
  /** 돈을 돌려준 곳. 완료·실패 안내 문구가 이걸로 갈린다. 빼면 포트원. */
  provider?: Provider;
  body: string;
}

const KIND_LABEL: Record<SupportKind, string> = {
  error: "오류 문의",
  feedback: "피드백",
  refund: "환불 요청",
};

/**
 * 환불 메일의 제공자별 문구. 포트원은 취소가 그 자리에서 끝나지만 Paddle 은 접수만 되고
 * 승인이 뒤따른다 — 같은 "완료" 로 적으면 운영자가 끝난 줄 안다.
 */
const REFUND_COPY: Record<Provider, { doneHead: string; done: string; failed: string }> = {
  portone: {
    doneHead: "[환불 완료]",
    done: "포트원 취소 완료 — 조치 불필요",
    failed: "⚠️ 포트원 취소 실패 — DB 는 refunded 다. 콘솔에서 수동 취소할 것.",
  },
  paddle: {
    doneHead: "[환불 접수]",
    done: "Paddle 환불 접수 — 승인은 Paddle 이 한다. 거절되면 [환불 실패] 메일이 따로 온다.",
    failed: "⚠️ Paddle 환불 실패·거절 — DB 는 refunded 다. 대시보드에서 수동 환불하거나 이용권을 되돌릴 것.",
  },
};

const KST = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/**
 * 운영 메일 한 통. 텍스트만 보낸다 — 받는 사람은 우리뿐이고, HTML 은 사용자가 쓴 본문을
 * 이스케이프해야 하는 부담만 늘린다.
 */
export function composeSupportMail(i: SupportMailInput): SupportMail {
  // 자동 환불이 끝난 메일(환불액이 있고 실패가 아님)은 옛 "[환불 요청] 취소해 주세요" 메일과 제목이
  // 달라야 한다 — 같으면 운영자가 이미 끝난 건을 또 취소하려 든다. [환불 요청] 은 환불액이 없는 옛 경로에만 남는다.
  const refundDone = i.kind === "refund" && !i.refundFailed && i.refundAmountLabel != null;
  const copy = REFUND_COPY[i.provider ?? "portone"];
  const head =
    i.kind === "refund" && i.refundFailed ? "[환불 실패]" : refundDone ? copy.doneHead : `[${KIND_LABEL[i.kind]}]`;
  const subject = i.targetLabel ? `${head} ${i.targetLabel} — ${i.userName}` : `${head} ${i.userName}`;

  const lines = [
    `문의 #${i.ticketId} · ${KST.format(new Date(i.createdAt))} (KST)`,
    "",
    `사용자 ${i.userId} · ${i.userName}`,
    `이메일: ${i.email ?? "(없음)"}`,
  ];
  if (i.targetLabel) lines.push(`대상: ${i.targetLabel}`);
  if (i.paymentId) lines.push(`결제 ID: ${i.paymentId}`);
  if (i.refundReason) lines.push(`환불 사유: ${i.refundReason}`);
  if (i.refundAmountLabel != null) lines.push(`환불액: ${i.refundAmountLabel}`);
  if (refundDone) lines.push(copy.done);
  if (i.refundFailed) lines.push(copy.failed);
  lines.push("", "─ 내용 ─", i.body.trim() === "" ? "(내용 없음)" : i.body);

  return { subject, text: lines.join("\n"), replyTo: i.email };
}

export interface MismatchMailInput {
  kind: "amount_mismatch" | "currency_mismatch";
  paymentId: string;
  userId: string;
  provider: Provider;
  /** 통화 표기까지 끝난 문자열. 주문이 기대한 값과 제공자가 말한 값. */
  expected: string;
  actual: string;
}

const PROVIDER_NAME: Record<Provider, string> = { portone: "포트원", paddle: "Paddle" };

/**
 * 결제는 됐는데 주문과 금액·통화가 맞지 않을 때의 운영 메일. 문의 티켓이 아니라 경보다 —
 * 돈은 제공자에게 잡혀 있고 이용권은 적립되지 않았으며, 사용자는 화면에서 "결제 실패" 를 봤다.
 */
export function composeMismatchMail(i: MismatchMailInput): SupportMail {
  const what = i.kind === "currency_mismatch" ? "통화" : "금액";
  const name = PROVIDER_NAME[i.provider];
  return {
    subject: `[결제 불일치] ${what} — ${i.paymentId}`,
    text: [
      `결제는 완료됐는데 주문과 ${what}이(가) 다릅니다. 이용권은 적립하지 않았고 행은 failed 로 내렸습니다.`,
      "",
      `결제 ID: ${i.paymentId} (${name})`,
      `사용자 ${i.userId}`,
      `주문: ${i.expected}`,
      `결제: ${i.actual}`,
      "",
      `⚠️ 돈은 ${name}에 잡혀 있다. 콘솔에서 환불하거나, 맞는 결제라면 수기로 적립할 것.`,
    ].join("\n"),
    replyTo: null,
  };
}
