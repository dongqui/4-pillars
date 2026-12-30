import type { Locale } from "@/i18n/locales";
import { localePath } from "@/i18n/path";
import { t } from "@/i18n/messages/legal";

/** 문서 아래 목록의 순서. 주소는 접두사 없는 경로. */
const DOC_LINKS = [
  ["terms", "/terms"],
  ["privacy", "/privacy"],
  ["refund", "/refund"],
  ["business", "/business"],
] as const;

/**
 * 법률 문서의 틀: 제목 · 개정일 · (번역본이면) 한국어 본 우선 안내 · 본문 · 네 문서로 가는 링크.
 * 본문은 `_content/<문서>/<언어>.tsx` 의 `Body` 가 들어온다.
 */
export function LegalPage({
  locale,
  title,
  updatedAt,
  translated = true,
  children,
}: {
  locale: Locale;
  title: string;
  updatedAt: string;
  /** false 면 그 언어로 따로 쓴 문서다 — "한국어 본 우선" 안내를 달지 않는다. ko 는 값과 무관하게 안내가 없다. */
  translated?: boolean;
  children: React.ReactNode;
}) {
  const m = t(locale);
  return (
    <article>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">{m.updated(updatedAt)}</p>
      {translated && m.translationNote !== null && (
        <p className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-[13px] leading-6 text-slate-500">
          {m.translationNote}
        </p>
      )}
      <div className="mt-8 text-[15px] leading-7 text-slate-700 [&_h2]:mt-9 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-slate-900 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1 [&_a]:text-accent [&_a]:underline">
        {children}
      </div>
      {/* 서버에서 언어를 아는 자리라 접두사를 직접 붙인다(@/i18n/Link 는 클라이언트 훅으로 언어를 읽는다). */}
      <nav className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-6 text-[13px] text-slate-500">
        {DOC_LINKS.map(([key, path]) => (
          <a key={key} href={localePath(locale, path)} className="hover:text-slate-800">
            {m.nav[key]}
          </a>
        ))}
      </nav>
    </article>
  );
}
