import { Link } from "@/i18n/Link";
import { cookies } from "next/headers";
import { BrandLogo } from "@/components/BrandLogo";
import { reviewLoginConfig } from "@/lib/auth/review-login";
import { getLocale } from "@/i18n/server";
import { t } from "@/i18n/messages/login";
import { t as common } from "@/i18n/messages/common";

type ProviderId = "kakao" | "google";

/** 표시명은 login 사전의 provider 에서 — 언어별 표기가 다르다. */
const PROVIDERS: { id: ProviderId; className: string; icon: React.ReactNode }[] = [
  {
    id: "kakao",
    className: "bg-[#FEE500] text-black/85 hover:brightness-[.97]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
        <path fill="#191919" d="M12 3C6.48 3 2 6.54 2 10.9c0 2.8 1.86 5.26 4.66 6.65l-.95 3.5c-.08.31.27.56.54.38l4.18-2.77c.51.05 1.03.08 1.57.08 5.52 0 10-3.54 10-7.9S17.52 3 12 3z" />
      </svg>
    ),
  },
  {
    id: "google",
    className: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
    ),
  },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const locale = await getLocale();
  const m = t(locale);
  const brand = common(locale).brandMark;
  const lastProvider = (await cookies()).get("last_provider")?.value;
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : "";
  // 카드사 심사 기간에만 켜진다(REVIEW_LOGIN_*). 꺼져 있으면 아래 폼이 통째로 없다.
  const reviewLoginOn = reviewLoginConfig() !== null;

  return (
    <main className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-5 py-5 sm:px-8">
        <BrandLogo size="md" />
        <Link href="/" className="text-sm font-medium text-slate-400 hover:text-slate-600">
          {common(locale).backArrow}
        </Link>
      </header>

      <div className="flex flex-1 items-center justify-center px-5 pb-20 sm:px-8">
        <div className="w-full max-w-[380px] text-center">
          <h1 className="mb-2.5 text-2xl font-bold leading-snug tracking-tight [word-break:keep-all] sm:text-[28px]">
            {m.title(brand)}
          </h1>
          <p className="mb-9 text-[15px] text-slate-400 [word-break:keep-all]">
            {m.lead1}
            <br />
            {m.lead2}
          </p>

          {error === "oauth" && (
            <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-[13px] text-red-600">
              {m.error.oauth}
            </p>
          )}

          {error === "email" && (
            <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-[13px] leading-[1.6] text-red-600 [word-break:keep-all]">
              {m.error.email1}
              <br />
              {m.error.email2}
            </p>
          )}

          {error === "review" && (
            <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-[13px] text-red-600">
              {m.error.review}
            </p>
          )}

          {error === "throttled" && (
            <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-[13px] text-red-600">
              {m.error.throttled}
            </p>
          )}

          <div className="flex flex-col gap-2.5">
            {PROVIDERS.map((p) => (
              <a
                key={p.id}
                href={`/api/auth/login/${p.id}${nextQuery}`}
                className={`relative flex h-[52px] items-center justify-center rounded-[14px] text-[15px] font-semibold transition ${p.className}`}
              >
                <span className="absolute left-[18px] flex">{p.icon}</span>
                {m.provider[p.id]}
                {lastProvider === p.id && (
                  <span className="absolute right-3.5 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white">
                    {m.recent}
                  </span>
                )}
              </a>
            ))}
          </div>

          {/* ⚠️ 임시 — PG 카드사 심사용. 심사가 끝나면 lib/auth/review-login.ts 의 목록대로 걷는다. */}
          {reviewLoginOn && (
            <form method="post" action="/api/auth/review-login" className="mt-7 text-left">
              <div className="mb-5 flex items-center gap-3 text-[12px] text-slate-300">
                <span className="h-px flex-1 bg-slate-200" />
                {m.review.or}
                <span className="h-px flex-1 bg-slate-200" />
              </div>
              {next && <input type="hidden" name="next" value={next} />}
              <div className="flex flex-col gap-2.5">
                <input
                  name="id"
                  type="text"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  placeholder={m.review.id}
                  aria-label={m.review.id}
                  className="h-[52px] rounded-[14px] border border-slate-200 bg-white px-4 text-[15px] text-slate-700 outline-none placeholder:text-slate-300 focus:border-slate-400"
                />
                <input
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder={m.review.password}
                  aria-label={m.review.password}
                  className="h-[52px] rounded-[14px] border border-slate-200 bg-white px-4 text-[15px] text-slate-700 outline-none placeholder:text-slate-300 focus:border-slate-400"
                />
                <button
                  type="submit"
                  className="h-[52px] rounded-[14px] bg-slate-900 text-[15px] font-semibold text-white transition hover:bg-slate-800"
                >
                  {m.review.submit}
                </button>
              </div>
            </form>
          )}

          <p className="mt-7 text-[12.5px] leading-[1.7] text-slate-400 [word-break:keep-all]">
            {m.notice.before(brand)}
            <a href="#" className="text-slate-500 underline">
              {m.notice.terms}
            </a>
            {m.notice.between}
            <a href="#" className="text-slate-500 underline">
              {m.notice.privacy}
            </a>
            {m.notice.after}
          </p>
        </div>
      </div>
    </main>
  );
}
