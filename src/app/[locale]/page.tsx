import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { isLocale } from "@/i18n/locales";
import type { Metadata } from "next";
import { localePath } from "@/i18n/path";
import { alternatesFor } from "@/i18n/seo";
import { LandingNav } from "./_components/LandingNav";
import { Hero } from "./_components/Hero";
import { CharacterSection } from "./_components/CharacterSection";
import { MenuSection } from "./_components/MenuSection";
import { TrustSection } from "./_components/TrustSection";
import { FooterCta } from "./_components/FooterCta";

/** 랜딩의 canonical 과 언어별 대체 URL. 제목·설명은 레이아웃 것을 물려받는다. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { alternates: alternatesFor(locale, "/") };
}

/**
 * 랜딩은 비로그인 방문자용이다. 로그인한 사람은 세션만 보고 바로 /home 으로 보낸다
 * (DB 조회 없이 판정하니 DB 장애가 랜딩을 500 으로 만들지 않는다).
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (await getSession()) redirect(localePath(locale, "/home"));

  return (
    <div className="flex-1">
      <LandingNav locale={locale} displayName={null} />
      <Hero locale={locale} displayName={null} />
      <CharacterSection locale={locale} />
      <MenuSection locale={locale} />
      <TrustSection locale={locale} />
      <FooterCta locale={locale} displayName={null} />
    </div>
  );
}
