"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Link } from "@/i18n/Link";
import { useLocale } from "@/i18n/client";
import { openLocales } from "@/i18n/open";
import { switchLocalePath } from "@/i18n/path";
import { messages } from "@/i18n/messages/common";

/**
 * 언어 전환기. 현재 경로·쿼리를 유지한 채 접두사만 바꾼 링크들이다. 열어 둔 언어만 내놓는다(i18n/closed.ts).
 *
 * 쿠키를 만지지 않는다 — 새 접두사 URL 을 밟으면 proxy 가 locale 쿠키를 갱신한다.
 * useSearchParams 는 Suspense 경계를 요구하므로 안쪽 컴포넌트를 한 겹 감싼다.
 */
export function LocaleSwitcher({ className }: { className?: string }) {
  return (
    <Suspense fallback={null}>
      <Links className={className} />
    </Suspense>
  );
}

function Links({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname() ?? "/";
  const search = useSearchParams()?.toString() ?? "";
  const current = search ? `${pathname}?${search}` : pathname;

  return (
    <nav aria-label={messages[locale].language} className={`flex items-center gap-3 text-[13px] ${className ?? ""}`}>
      {openLocales().map((l) => (
        <Link
          key={l}
          href={switchLocalePath(current, l)}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          className={l === locale ? "font-semibold text-slate-900" : "text-slate-500 hover:text-slate-900"}
        >
          {messages[l].localeName}
        </Link>
      ))}
    </nav>
  );
}
