"use client";
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import * as PortOne from "@portone/browser-sdk/v2";
import type { PaymentMethodId } from "../_lib/methods";
import type { TicketPackage } from "../_lib/pricing";
import type { OrderResponse } from "@/lib/payments/order";
import { isUserCancel } from "@/lib/payments/cancel";
import { useLocale } from "@/i18n/client";
import { localePath } from "@/i18n/path";
import { t } from "@/i18n/messages/checkout";

export type PaymentStatus = "idle" | "pending";

/** fallback 은 서버가 error 를 주지 않았을 때 사용자에게 보일 문구 — 그 언어의 사전 값. */
async function postJson(url: string, body: unknown, fallback: string): Promise<unknown> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error;
    throw new Error(message ?? fallback);
  }
  return data;
}

/**
 * 결제 시작. 주문 생성 → 결제창 → 완료 확정 → 완료 화면.
 *
 * 금액·상품명을 여기서 만들지 않는다 — 전부 주문 생성 응답에서 온다.
 * 브라우저가 정할 수 있는 값은 "어느 패키지를 어느 수단으로" 뿐이다.
 *
 * 완료 API 를 브라우저가 불러도 되는 이유: 포트원 결제창이 승인까지 끝냈다.
 * 사용자가 그 사이 창을 닫아도 돈은 이미 잡혔고, 웹훅이 뒤이어 확정한다.
 * (토스 시절엔 승인이 서버 몫이라 이 자리에 확정 호출을 둘 수 없었다.)
 */
export function usePayment(next: string) {
  const router = useRouter();
  const locale = useLocale();
  const failed = t(locale).pay.failed;
  const [status, setStatus] = useState<PaymentStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const pay = useCallback(
    async (pkg: Pick<TicketPackage, "id" | "currency">, method: PaymentMethodId) => {
      setStatus("pending");
      setError(null);
      try {
        const order = (await postJson(
          "/api/payments/orders",
          // 통화는 화면이 보여 준 값을 그대로 싣는다 — 서버가 그 통화의 금액을 표에서 읽는다.
          { packageId: pkg.id, currency: pkg.currency, method, next },
          failed,
        )) as OrderResponse;

        if (order.provider !== "portone") throw new Error(failed);

        // 공통 값과 판별자를 나눈다 — 우리 OrderResponse 가 payMethod 로 갈라지는
        // 판별 유니온이라 이걸 좁혀서 쓴다. SDK 의 PaymentRequest 타입은
        // easyPay 를 옵셔널로 받을 뿐이라, 스프레드만으로는 provider 누락을 잡아 주지 않는다.
        const base = {
          storeId: order.storeId,
          channelKey: order.channelKey,
          paymentId: order.paymentId,
          orderName: order.orderName,
          totalAmount: order.totalAmount,
          // OrderResponse(src/lib/payments/order.ts)의 currency 가 이미 PortOne SDK 가
          // 받는 리터럴 집합의 부분집합이라 캐스팅이 필요 없다.
          currency: order.currency,
          redirectUrl: order.redirectUrl,
          customer: order.customer,
        };

        // 간편결제는 허브형으로 직접 연다 — 채널이 KCP 하나뿐이라
        // 어느 간편결제인지는 easyPayProvider 만이 결정한다.
        const res =
          order.payMethod === "EASY_PAY"
            ? await PortOne.requestPayment({
                ...base,
                payMethod: "EASY_PAY",
                easyPay: { easyPayProvider: order.easyPayProvider },
              })
            : await PortOne.requestPayment({ ...base, payMethod: "CARD" });

        // 모바일은 여기까지 오지 않는다 — 결제창이 페이지를 떠났고,
        // 돌아올 때는 /api/payments/return 이 받는다.
        // code 가 있으면 실패다. 사용자가 결제창을 닫아도 이 갈래로 오는데, 그건
        // 오류가 아니다 — 문구 없이 버튼만 다시 눌리게 둔다.
        if (res && isUserCancel(res)) {
          setStatus("idle");
          return;
        }
        if (res?.code != null) throw new Error(res.message ?? failed);

        await postJson("/api/payments/complete", { paymentId: order.paymentId }, failed);
        // 모바일 착지와 같은 완료 화면으로 모은다. replace 인 이유: 뒤로 가기로 충전
        // 화면에 돌아와도 이미 충전이 끝나 있어 히스토리에 남길 이유가 없다.
        const q = new URLSearchParams({ orderId: order.paymentId, next });
        router.replace(localePath(locale, `/checkout/done?${q}`));
      } catch (e) {
        setError(e instanceof Error ? e.message : failed);
        setStatus("idle");
      }
    },
    [next, router, locale, failed],
  );

  return { pay, status, error };
}
