import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { availableMethods } from "@/lib/payments/config";
import { currencyFor } from "@/lib/payments/market";
import { listPackages } from "@/lib/payments/pricing";
import { safeNextPath } from "@/lib/nav/next-param";
import { first, type SearchParams } from "@/lib/profiles/param";
import { getBalance } from "@/lib/tickets/wallet";
import { CheckoutHeader } from "./_components/CheckoutHeader";
import { CheckoutView } from "./_components/CheckoutView";
import { localePath } from "@/i18n/path";
import { getLocale } from "@/i18n/server";

/**
 * 이용권 충전 화면.
 *
 * 프로필을 읽지 않는다 — 충전에는 대상이 없다. 단건 결제 시절의 소유 확인·중복
 * 결제 가드가 사라진 것은 누락이 아니라 상품이 바뀐 결과다.
 */
export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const locale = await getLocale();
  const next = safeNextPath(first(sp.next), locale);

  const session = await getSession();
  if (session === null) {
    const backTo = localePath(locale, `/checkout?next=${encodeURIComponent(next)}`);
    redirect(localePath(locale, `/login?next=${encodeURIComponent(backTo)}`));
  }

  const balance = await getBalance(session.userId);

  return (
    <div className="flex flex-1 flex-col bg-slate-50">
      <CheckoutHeader />
      <CheckoutView
        next={next}
        balance={balance}
        packages={listPackages(currencyFor(locale))}
        available={availableMethods()}
      />
    </div>
  );
}
