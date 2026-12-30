import { Link } from "@/i18n/Link";
import { cookies } from "next/headers";
import { BrandLogo } from "@/components/BrandLogo";
import { loginProvidersFor } from "@/lib/auth/exposure";
import { PROVIDER_CONFIG } from "./_components/providers";
import { getLocale } from "@/i18n/server";
import { t } from "@/i18n/messages/login";
import { t as common } from "@/i18n/messages/common";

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
  // 언어마다 내놓는 공급자가 다르다(ja 는 LINE 먼저). 키가 없는 공급자는 빠진다.
  const providers = loginProvidersFor(locale);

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
            {providers.map((id) => (
              <a
                key={id}
                href={`/api/auth/login/${id}${nextQuery}`}
                className={`relative flex h-[52px] items-center justify-center rounded-[14px] text-[15px] font-semibold transition ${PROVIDER_CONFIG[id].buttonClassName}`}
              >
                <span className="absolute left-[18px] flex">{PROVIDER_CONFIG[id].icon}</span>
                {m.provider[id]}
                {lastProvider === id && (
                  <span className="absolute right-3.5 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white">
                    {m.recent}
                  </span>
                )}
              </a>
            ))}
          </div>

          <p className="mt-7 text-[12.5px] leading-[1.7] text-slate-400 [word-break:keep-all]">
            {m.notice.before(brand)}
            <Link href="/terms" className="text-slate-500 underline">
              {m.notice.terms}
            </Link>
            {m.notice.between}
            <Link href="/privacy" className="text-slate-500 underline">
              {m.notice.privacy}
            </Link>
            {m.notice.after}
          </p>
        </div>
      </div>
    </main>
  );
}
