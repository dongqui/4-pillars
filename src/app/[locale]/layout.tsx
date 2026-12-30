import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/common";
import { SITE_URL } from "@/lib/site";
import "../globals.css";

type Params = { params: Promise<{ locale: string }> };

/**
 * 언어별 글꼴 CSS. 레이아웃이 현재 언어의 링크 하나만 넣는다 (CDN 유지).
 * globals.css 의 html:lang(ja)·html:lang(zh) 가 --font-sans 스택을 같이 바꾼다.
 */
const FONT_LINKS: Record<Locale, string> = {
  ko: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css",
  en: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css",
  ja: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-jp.css",
  zh: "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&display=swap",
};

/** og:locale 값(언어_지역). 공유 미리보기가 언어를 고를 때 본다. */
const OG_LOCALE: Record<Locale, string> = { ko: "ko_KR", ja: "ja_JP", en: "en_US", zh: "zh_CN" };

async function localeOf({ params }: Params): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const locale = await localeOf(props);
  const m = t(locale);
  return {
    // 상대 경로로 적은 메타 URL(아이콘·og)을 운영 주소로 푼다.
    metadataBase: new URL(SITE_URL),
    title: m.siteTitle,
    description: m.siteDescription,
    // 공유 미리보기. 여기에는 **어느 페이지에나 참인 값**만 둔다 — 레이아웃의 openGraph 는 자기 것을
    // 정하지 않은 모든 페이지가 통째로 물려받는다. og:title·og:description 을 두면 공유 지도
    // ("OO의 관계 지도")나 약관이 전부 사이트 제목으로 미리보기에 뜬다; 없으면 수집기가 <title> 과
    // description 으로 물러난다. canonical·hreflang·og:url 도 같은 이유로 페이지가 낸다(`alternatesFor`).
    openGraph: { type: "website", siteName: m.siteTitle, locale: OG_LOCALE[locale] },
    twitter: { card: "summary" },
    // iOS Safari 는 전화번호처럼 생긴 글자를 멋대로 <a href="tel:..."> 로 감싼다.
    // 사업자등록번호(432-33-01882)가 딱 그 꼴이라 서버 HTML 에 없던 링크가
    // 하이드레이션 직전 DOM 에 생기고, React 는 트리 전체를 버리고 다시 그린다.
    // 전화번호 링크는 우리가 직접 건다 — 브라우저 추측에 맡기지 않는다.
    formatDetection: { telephone: false },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode }> & Params) {
  const locale = await localeOf({ params });
  return (
    <html lang={locale} className="h-full antialiased">
      <head>
        <link rel="stylesheet" href={FONT_LINKS[locale]} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
