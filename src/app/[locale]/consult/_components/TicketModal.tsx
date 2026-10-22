"use client";

import { useEffect } from "react";
import { Link } from "@/i18n/Link";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/messages/consult";
import { DEFAULT_TURN_LIMIT } from "@/lib/consultations/budget";
import { consultCheckoutHref } from "../_lib/consult-href";

interface Props {
  balance: number;
  /** 결제 뒤 돌아올 목록의 프로필 — 지금 셀렉터가 고른 사람이다 */
  profileId: string;
  onClose: () => void;
}

/**
 * 이용권이 없을 때 상담을 시작하려 하면 뜨는 안내(시안 "이용권 모달").
 *
 * 시안 문구는 "한 번 열면 자유롭게 대화할 수 있어요" 였는데 그대로 쓰지 않았다 —
 * 상담 한 건은 {@link DEFAULT_TURN_LIMIT} 턴까지고, 사기 전에 읽는 문구가 실제
 * 조건과 다르면 그건 시안이 아니라 오해다. 숫자도 상수에서 읽어 예산이 바뀌면
 * 문구가 같이 따라간다.
 */
export function TicketModal({ balance, profileId, onClose }: Props) {
  const m = t(useLocale()).ticketModal;
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 p-6 backdrop-blur-[3px]"
    >
      <div className="w-full max-w-[352px] rounded-[22px] bg-white px-[26px] pb-[22px] pt-[30px] shadow-[0_24px_60px_-12px_rgba(15,23,42,0.3)]">
        <div className="mb-[18px] flex h-11 w-11 items-center justify-center rounded-[14px] bg-accent-50 text-[16px] font-extrabold tracking-[-0.03em] text-accent">
          1
        </div>
        <h2 id="ticket-modal-title" className="mb-2 text-[19px] font-bold tracking-[-0.03em]">
          {m.title}
        </h2>
        <p className="mb-5 text-[14.5px] leading-[1.6] text-slate-500 [text-wrap:pretty]">
          {m.desc(DEFAULT_TURN_LIMIT)}
        </p>
        <div className="mb-5 flex items-center justify-between rounded-[13px] border border-slate-100 bg-slate-50 px-[15px] py-[13px]">
          <span className="text-[13.5px] text-slate-500">{m.balance}</span>
          <span className="text-[14.5px] font-bold tabular-nums text-slate-900">{m.count(balance)}</span>
        </div>
        <div className="flex flex-col gap-2">
          <Link
            href={consultCheckoutHref(profileId)}
            className="flex h-[50px] items-center justify-center rounded-[14px] bg-accent text-[15.5px] font-bold tracking-[-0.02em] text-white hover:bg-accent-700"
          >
            {m.buy}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="h-[46px] rounded-[14px] text-[14.5px] font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-700"
          >
            {m.later}
          </button>
        </div>
      </div>
    </div>
  );
}
