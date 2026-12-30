import { NextResponse, type NextRequest } from "next/server";
import { resolveLocale } from "@/i18n/detect";
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_HEADER, isLocale, type Locale } from "@/i18n/locales";
import { CLOSED_FALLBACK, isOpenLocale, toOpenLocale } from "@/i18n/open";
import { localeFromPath, switchLocalePath } from "@/i18n/path";

/**
 * 언어 접두사 라우팅.
 *
 * | 요청                     | 처리                                                     |
 * |--------------------------|----------------------------------------------------------|
 * | /api/…                   | 재작성 없음. locale 쿠키에서 x-locale 헤더만 얹는다      |
 * | /ko/… /ja/… /en/… /zh/…  | 통과. x-locale = 접두사, 응답 쿠키 locale 갱신           |
 * | 닫아 둔 언어의 접두사    | 같은 자리의 영어로 302 (i18n/closed.ts)                  |
 * | /                        | 쿠키 → 접속 국가 → Accept-Language → ko 로 302           |
 * | 그 외 접두사 없는 경로   | 쿠키 언어(없으면 ko)를 붙여 301. 옛 링크 호환 겸 안전망  |
 *
 * x-locale 은 모든 분기에서 덮어쓴다 — 클라이언트가 보낸 값을 믿지 않는다.
 * 닫아 둔 언어는 x-locale 에 실리지 않는다: 접두사는 리디렉트되고 쿠키는 영어로 읽는다.
 * 302 인 이유는 임시라서다 — 301 은 브라우저가 기억해 다시 열었을 때 발목을 잡는다.
 * 이 파일은 매 요청마다 돈다. DB·Redis 모듈을 끌어오지 않는다.
 */

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function pass(req: NextRequest, locale: Locale): NextResponse {
  const headers = new Headers(req.headers);
  headers.set(LOCALE_HEADER, locale);
  return NextResponse.next({ request: { headers } });
}

export function proxy(req: NextRequest): NextResponse {
  const { pathname, search } = req.nextUrl;
  const cookie = req.cookies.get(LOCALE_COOKIE)?.value;
  const cookieLocale = isLocale(cookie) ? toOpenLocale(cookie) : null;

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return pass(req, cookieLocale ?? DEFAULT_LOCALE);
  }

  const prefixed = localeFromPath(pathname);
  if (prefixed !== null) {
    if (!isOpenLocale(prefixed)) {
      return NextResponse.redirect(new URL(switchLocalePath(pathname, CLOSED_FALLBACK) + search, req.url), 302);
    }
    const res = pass(req, prefixed);
    res.cookies.set(LOCALE_COOKIE, prefixed, {
      path: "/",
      sameSite: "lax",
      maxAge: COOKIE_MAX_AGE,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  }

  if (pathname === "/") {
    const locale = resolveLocale({
      cookie: cookieLocale,
      country: req.headers.get("x-vercel-ip-country"),
      acceptLanguage: req.headers.get("accept-language"),
    });
    return NextResponse.redirect(new URL(`/${locale}${search}`, req.url), 302);
  }

  const locale = cookieLocale ?? DEFAULT_LOCALE;
  return NextResponse.redirect(new URL(`/${locale}${pathname}${search}`, req.url), 301);
}

export const config = {
  // _next 와 확장자가 있는 파일(아이콘·정적 파일)은 건너뛴다. /api 는 점이 있어도 전부
  // 잡는다 — 빠지는 순간 클라이언트가 보낸 x-locale 이 그대로 핸들러에 닿는다.
  matcher: ["/((?!api/|_next|.*\\..*).*)", "/api", "/api/:path*"],
};
