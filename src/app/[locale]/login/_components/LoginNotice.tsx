import { Link } from "@/i18n/Link";
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/login";
import { t as common } from "@/i18n/messages/common";

const LINK =
  "text-slate-500 underline hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function LoginNotice({ locale }: { locale: Locale }) {
  const m = t(locale);
  return (
    <div>
      <p className="text-[12.5px] text-slate-400 leading-[1.7] mt-7 break-keep">
        {m.notice.before(common(locale).brandMark)}
        <Link href="/terms" className={LINK}>
          {m.notice.terms}
        </Link>
        {m.notice.between}
        <Link href="/privacy" className={LINK}>
          {m.notice.privacy}
        </Link>
        {m.notice.after}
      </p>
      <p className="text-[12.5px] text-[#C7CBD1] mt-2.5 flex items-center justify-center gap-1.5">
        {m.secure}
      </p>
    </div>
  );
}
