import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/common";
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

async function localeOf({ params }: Params): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const m = t(await localeOf(props));
  return {
    title: m.siteTitle,
    description: m.siteDescription,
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
