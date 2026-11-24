"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "@/i18n/client";
import { t as common } from "@/i18n/messages/common";
import { t, type SupportMessages } from "@/i18n/messages/support";
import type { Currency } from "@/lib/payments/currency";
import { currencyFor } from "@/lib/payments/market";
import { unitPrice } from "@/lib/payments/pricing";
import {
  BODY_MAX,
  REFUND_REASONS,
  canSubmit,
  optionDateParts,
  serviceKey,
  type RefundReason,
  type ServiceDetail,
  type ServiceTarget,
  type SupportKind,
  type SupportOptions,
} from "@/lib/support/types";
import { isOutsideRect } from "./backdrop";

interface Row {
  key: string;
  title: string;
  sub: string;
  meta: string;
  disabled: boolean;
  target?: ServiceTarget;
  /** 환불 줄만 — 버튼에 찍을 환불액. 그 결제의 통화로 표기까지 끝난 문자열이다(서버가 계산한 표시용). */
  refundLabel?: string;
}

type Loaded =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; rows: Row[]; balance: number | null };

/** 와이어의 재료 → 그 언어의 제목·부제. 서버는 문구를 모른다 (스펙 §4). */
function detailText(m: SupportMessages, d: ServiceDetail): { title: string; sub: string } {
  const o = m.option;
  switch (d.kind) {
    case "full_report":
      return { title: o.report, sub: d.profileName ?? o.deleted };
    case "compatibility":
      return { title: o.match, sub: d.names ? o.pair(d.names[0], d.names[1]) : o.deleted };
    case "consultation":
      return { title: o.consult, sub: d.deleted ? o.deleted : (d.title ?? o.untitledConsult) };
    case "yearly_flow":
      return { title: o.flow(d.year), sub: d.profileName ?? o.deleted };
    case "map":
      return { title: o.map, sub: d.centerName };
    case "other":
      return { title: o.other, sub: o.otherSub };
  }
}

type DateCopy = { today: string; yesterday: string; monthDay: (m: number, d: number) => string };

function dateText(m: DateCopy, iso: string | null, now: Date): string {
  const p = optionDateParts(iso, now);
  if (p === null) return "";
  if (p.kind === "today") return m.today;
  if (p.kind === "yesterday") return m.yesterday;
  return m.monthDay(p.month, p.date);
}

/** 응답 → 화면 줄. 날짜 메타를 여기서(받는 순간) 계산해 렌더를 순수하게 둔다. */
function toRows(
  date: DateCopy,
  m: SupportMessages,
  tickets: (n: number | null) => string,
  /** 금액 표기. 통화는 화면의 언어가 아니라 그 결제가 청구된 통화다. */
  price: (amount: number, currency: Currency) => string,
  o: SupportOptions,
  now: Date,
): { rows: Row[]; balance: number | null } {
  if (o.kind === "error") {
    return {
      rows: o.items.map((it) => ({
        key: serviceKey(it.target),
        ...detailText(m, it.detail),
        meta: dateText(date, it.createdAt, now),
        disabled: false,
        target: it.target,
      })),
      balance: null,
    };
  }
  return {
    rows: o.items.map((it) => ({
      key: it.purchaseId,
      title: m.option.purchase(tickets(it.tickets), price(it.amount, it.currency)),
      sub: m.option.refundSub(it.remaining, price(it.refundAmount, it.currency)),
      meta: dateText(date, it.createdAt, now),
      disabled: false,
      refundLabel: price(it.refundAmount, it.currency),
    })),
    balance: o.balance,
  };
}

/**
 * 헤더 ⋯ 메뉴의 오류 문의 · 피드백 · 환불 요청 모달. 열려 있는 동안만 마운트한다.
 *
 * <dialog>.showModal() 을 쓰는 이유는 LeaveConfirmDialog 와 같다(top layer, 포커스 트랩, Esc).
 * 760px 미만은 아래에서 올라오는 시트, 이상은 가운데 카드 — 시안의 mobile 분기와 같은 경계다.
 */
export function SupportDialog({ kind, onClose }: { kind: SupportKind; onClose: () => void }) {
  const locale = useLocale();
  const m = t(locale);
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const copy = m.kinds[kind];

  const [loaded, setLoaded] = useState<Loaded>(
    kind === "feedback" ? { status: "ready", rows: [], balance: null } : { status: "loading" },
  );
  const [attempt, setAttempt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [reason, setReason] = useState<RefundReason | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [result, setResult] = useState<{ amount: number; currency: Currency; pending: boolean } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  useEffect(() => {
    if (kind === "feedback") return;
    let cancelled = false;
    const lm = t(locale);
    const c = common(locale);
    const tickets = (n: number | null) => (n === null ? c.terms.ticket : c.tickets(n));
    fetch(`/api/support/options?kind=${kind}`)
      .then((r) => (r.ok ? (r.json() as Promise<SupportOptions>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!cancelled) setLoaded({ status: "ready", ...toRows(c.date, lm, tickets, c.price, data, new Date()) });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ status: "failed" });
      });
    return () => {
      cancelled = true;
    };
  }, [kind, attempt, locale]);

  function close() {
    if (!sending) onClose();
  }

  const rows = loaded.status === "ready" ? loaded.rows : [];
  const ready = canSubmit(kind, { pick, reason, text }) && !sending;

  async function submit() {
    if (!ready) return;
    const row = rows.find((r) => r.key === pick);
    const isRefund = kind === "refund";
    // 환불은 문의 접수가 아니라 즉시 실행이라 다른 주소로 간다. 금액은 보내지 않는다 — 서버가 다시 계산한다.
    const url = isRefund ? "/api/refunds" : "/api/support";
    const payload = isRefund
      ? { purchaseId: pick, reason, body: text }
      : kind === "error"
        ? { kind, target: row?.target, body: text }
        : { kind, body: text };

    setSending(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        if (isRefund) {
          setResult((await res.json()) as { amount: number; currency: Currency; pending: boolean });
        }
        setSent(true);
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? m.fail);
    } catch {
      setError(m.fail);
    } finally {
      setSending(false);
    }
  }

  const pickedRefund = rows.find((r) => r.key === pick)?.refundLabel ?? null;
  const price = common(locale).price;
  // 정책 줄의 "장당 얼마" 는 이 언어의 시장 통화로 적는다 — 지금 여기서 사면 그 값이다.
  const marketCurrency = currencyFor(locale);
  const policy = m.refund.policy(price(unitPrice(marketCurrency), marketCurrency));

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={(e) => {
        // Esc. 기본 동작에 맡기면 DOM 만 닫히고 부모 상태는 열린 채로 남는다.
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        const el = ref.current;
        if (e.target === el && el && isOutsideRect(el.getBoundingClientRect(), e.clientX, e.clientY)) close();
      }}
      // 기본: 하단 시트. 760px 이상: 가운데 카드. preflight 가 지운 margin:auto 를 되돌린다.
      className="mx-0 mb-0 mt-auto max-h-[92vh] w-full max-w-none overflow-y-auto rounded-t-[22px] bg-white px-5 pb-6 pt-[22px] text-slate-900 shadow-[0_-20px_60px_-20px_rgba(15,23,42,.35)] backdrop:bg-slate-900/45 backdrop:backdrop-blur-[2px] min-[760px]:m-auto min-[760px]:max-h-[88vh] min-[760px]:max-w-[460px] min-[760px]:rounded-[22px] min-[760px]:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={titleId} className="text-[20px] font-bold leading-[1.3] tracking-[-0.04em]">
            {copy.title}
          </h2>
          <p id={descId} className="mt-[5px] text-[13.5px] text-slate-500 [text-wrap:pretty]">
            {copy.desc}
          </p>
        </div>
        <button
          type="button"
          aria-label={m.close}
          onClick={close}
          className="flex h-8 w-8 flex-none cursor-pointer items-center justify-center rounded-full bg-slate-100 text-[15px] text-slate-500 hover:bg-slate-200"
        >
          ✕
        </button>
      </div>

      {sent ? (
        <div className="pb-2 pt-[34px] text-center" role="status">
          <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-accent-50 text-[20px] font-bold text-accent">
            ✓
          </div>
          <div className="text-[17px] font-bold tracking-[-0.03em]">
            {kind === "refund" && result?.pending ? m.refund.pendingTitle : copy.sentTitle}
          </div>
          <div className="mt-1.5 text-[13.5px] text-slate-500">
            {kind === "refund" && result
              ? m.refund.sentDesc(price(result.amount, result.currency), result.pending)
              : copy.sentDesc}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mt-[26px] w-full cursor-pointer rounded-[14px] bg-slate-900 py-[15px] text-[15px] font-bold text-white"
          >
            {m.ok}
          </button>
        </div>
      ) : (
        <>
          {kind === "refund" && (
            <ul className="mt-[18px] rounded-[14px] bg-slate-50 px-4 py-3 text-[12.5px] leading-[1.6] text-slate-600 [word-break:keep-all]">
              {policy.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}

          {copy.picker && (
            <div className="mt-[22px]">
              <div className="mb-[9px] flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-bold text-slate-700">{copy.picker}</span>
                {loaded.status === "ready" && loaded.balance !== null && (
                  <span className="text-[12.5px] text-slate-400">{m.refund.balance(loaded.balance)}</span>
                )}
              </div>

              {loaded.status === "loading" && (
                <div className="flex flex-col gap-[7px]" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-[62px] animate-pulse rounded-[14px] bg-slate-100" />
                  ))}
                </div>
              )}

              {loaded.status === "failed" && (
                <div className="rounded-[14px] border border-slate-200 px-4 py-5 text-center text-[13.5px] text-slate-500">
                  {m.loadFailed}{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setLoaded({ status: "loading" });
                      setAttempt((n) => n + 1);
                    }}
                    className="cursor-pointer font-semibold text-accent"
                  >
                    {m.retry}
                  </button>
                </div>
              )}

              {loaded.status === "ready" && rows.length === 0 && (
                <div className="rounded-[14px] border border-slate-200 px-4 py-5 text-center text-[13.5px] text-slate-500">
                  {m.refund.noRefundable}
                </div>
              )}

              {loaded.status === "ready" && rows.length > 0 && (
                <div role="radiogroup" aria-label={copy.picker} className="flex max-h-[252px] flex-col gap-[7px] overflow-y-auto">
                  {rows.map((r) => {
                    const on = pick === r.key;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        disabled={r.disabled}
                        onClick={() => setPick(r.key)}
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] px-3.5 py-3 text-left transition-colors disabled:cursor-default disabled:opacity-50 ${
                          on ? "border-accent bg-[#F5F8FF]" : "border-slate-200 bg-white"
                        }`}
                      >
                        <span
                          className={`flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full border-[1.5px] ${
                            on ? "border-accent" : "border-slate-300"
                          }`}
                        >
                          <span className={`h-2 w-2 rounded-full ${on ? "bg-accent" : "bg-transparent"}`} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14.5px] font-semibold tracking-[-0.02em] text-slate-900">{r.title}</span>
                          <span className="mt-0.5 block truncate text-[12.5px] text-slate-400">{r.sub}</span>
                        </span>
                        <span className="flex-none whitespace-nowrap text-[12.5px] text-slate-400">{r.meta}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {kind === "refund" && (
            <div className="mt-5">
              <div className="mb-[9px] text-[12.5px] font-bold text-slate-700">{m.refund.reason}</div>
              <div role="radiogroup" aria-label={m.refund.reason} className="flex flex-wrap gap-[7px]">
                {REFUND_REASONS.map((value, i) => {
                  const on = reason === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setReason(value)}
                      className={`cursor-pointer rounded-full border-[1.5px] px-3.5 py-[9px] text-[13.5px] font-semibold tracking-[-0.01em] transition-colors ${
                        on ? "border-accent bg-[#F5F8FF] text-accent-700" : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      {m.refundReasons[i]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <label className="mt-5 block">
            <span className="mb-[9px] block text-[12.5px] font-bold text-slate-700">{copy.textLabel}</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={copy.placeholder}
              rows={5}
              maxLength={BODY_MAX}
              className="block w-full resize-y rounded-[14px] border-[1.5px] border-slate-200 bg-slate-50 px-3.5 py-[13px] text-[14.5px] leading-[1.55] text-slate-900 outline-none focus:border-accent focus:bg-white"
            />
          </label>

          {error && (
            <p role="alert" className="mt-3 text-[13px] text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={submit}
            disabled={!ready}
            className="mt-[22px] w-full cursor-pointer rounded-[14px] bg-accent py-[15px] text-[15px] font-bold text-white transition-colors disabled:cursor-default disabled:bg-slate-300"
          >
            {sending
              ? m.sending
              : kind === "refund"
                ? m.refund.button(pickedRefund)
                : copy.submit}
          </button>
        </>
      )}
    </dialog>
  );
}
