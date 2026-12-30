import type { ReactNode } from "react";
import type { Locale } from "@/i18n/locales";

/**
 * 법률 문서 한 편(한 언어). 본문은 문단·목록·링크가 섞인 긴 글이라 문자열 사전이 아니라 JSX 다.
 *
 * ko 가 원문이고 ja·en·zh 는 같은 내용을 옮긴 번역본이다(한국어 본 우선 — `legal` 사전의
 * `translationNote` 가 문서 머리에 밝힌다). 원문을 고치면 세 번역본도 같이 고친다.
 */
export interface LegalDoc {
  /** 문서 제목(h1·탭 제목). */
  title: string;
  /** 메타 설명. */
  description: string;
  /** 최종 개정일(YYYY-MM-DD). 번역본도 원문의 개정일을 따른다. */
  updatedAt: string;
  /**
   * 원문을 옮긴 글이 아니라 그 언어로 따로 쓴 문서면 true — "한국어 본 우선" 안내를 달지 않는다.
   * 일본어 사업자정보가 그렇다: 한국어 "사업자정보" 의 번역이 아니라 일본 법의 표시 항목을 채운 문서다.
   */
  standalone?: true;
  Body: () => ReactNode;
}

/** 한 문서의 네 언어. 한 언어가 빠지면 컴파일 에러다. */
export type LegalDocs = Record<Locale, LegalDoc>;
