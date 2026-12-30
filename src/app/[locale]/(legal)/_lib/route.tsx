import type { Metadata } from "next";
import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/locales";
import { alternatesFor } from "@/i18n/seo";
import { t as common } from "@/i18n/messages/common";
import { LegalPage } from "../_components/LegalPage";
import type { LegalDocs } from "../_content/types";

/** 법률 페이지 넷이 받는 props. 언어는 경로(`params.locale`)에서 온다. */
export type LegalProps = { params: Promise<{ locale: string }> };

async function localeOf({ params }: LegalProps): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

/**
 * 법률 페이지의 메타. 제목·설명은 그 언어의 문서에서, canonical·hreflang 은 `path` 로 만든다.
 * `path` 는 접두사 없는 자기 주소(`"/terms"`) — `PUBLIC_PATHS` 에 있는 값이어야 사이트맵과 맞는다.
 */
export async function legalMetadata(docs: LegalDocs, path: string, props: LegalProps): Promise<Metadata> {
  const locale = await localeOf(props);
  const doc = docs[locale];
  return {
    title: `${doc.title} | ${common(locale).siteTitle}`,
    description: doc.description,
    alternates: alternatesFor(locale, path),
  };
}

/** 그 언어의 문서를 골라 법률 페이지 틀에 넣는다. */
export async function renderLegal(docs: LegalDocs, props: LegalProps): Promise<ReactElement> {
  const locale = await localeOf(props);
  const { title, updatedAt, standalone, Body } = docs[locale];
  return (
    <LegalPage locale={locale} title={title} updatedAt={updatedAt} translated={!standalone}>
      <Body />
    </LegalPage>
  );
}
