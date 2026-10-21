import { Link } from "@/i18n/Link";
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/landing";
import { AppBrand } from "@/components/AppBrand";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { UserMenu } from "./UserMenu";

interface LandingNavProps {
  locale: Locale;
  /** 로그인하지 않았으면 null. 이름은 page.tsx 에서 폴백까지 끝내고 넘어온다. */
  displayName: string | null;
}

export function LandingNav({ locale, displayName }: LandingNavProps) {
  const m = t(locale).nav;
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/[.82] backdrop-blur-md">
      <div className="mx-auto flex h-[60px] max-w-[1120px] items-center justify-between gap-3.5 px-5 md:h-[68px] md:px-8">
        {/* 로그인했으면 로고도 /home 으로 — 랜딩에서는 그대로 맨 위로 돌아간다. */}
        <AppBrand href={displayName === null ? "/" : "/home"} />
        <nav className="flex min-w-0 items-center gap-1.5">
          {/* 모바일에서는 숨긴다 — 아래 "내 사주 보기" 와 같은 이유로 한 줄에 다 안 들어간다.
              계정 메뉴 안에 같은 전환기가 있어 길이 끊기지는 않는다. */}
          <LocaleSwitcher className="mr-2 hidden md:flex" />
          {displayName === null ? (
            <>
              {/* /login 의 기본 행선지가 이미 /home 이라 next 를 붙이지 않는다. */}
              <Link
                href="/login"
                className="rounded-[10px] px-3.5 py-2 text-[14.5px] font-medium text-slate-600 hover:bg-slate-100"
              >
                {m.login}
              </Link>
              <Link
                href="/funnel?step=name"
                className="whitespace-nowrap rounded-xl bg-accent px-[18px] py-2.5 text-[14.5px] font-semibold text-white hover:bg-accent-700"
              >
                {m.start}
              </Link>
            </>
          ) : (
            <>
              {/* 리포트만 있는 곳이 아니다 — 홈에는 캐릭터·상담·관계 지도·궁합이
                  같이 걸려 있다. 그 전부를 덮는 말로 "내 사주" 를 쓴다.

                  모바일에서는 숨긴다 — 로고 + 이 버튼 + 이름 칩이 한 줄에 다 들어가지
                  않아 헤더가 뷰포트를 넘기고, 랜딩 전체에 가로 스크롤이 생긴다.
                  프로필 메뉴 안에 같은 "내 사주" 항목이 있어 길이 끊기지는 않는다. */}
              <Link
                href="/home"
                className="ml-2.5 hidden whitespace-nowrap rounded-xl bg-accent px-[18px] py-2.5 text-[14.5px] font-semibold text-white hover:bg-accent-700 md:inline-block"
              >
                {m.mySaju}
              </Link>
              <UserMenu displayName={displayName} />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
