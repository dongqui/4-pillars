"use client";

// 유일하게 next/link 를 직접 쓰는 자리 — eslint.config.mjs 가 이 파일만 규칙에서 뺀다.
import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLocale } from "./client";
import { localePath } from "./path";

export type LinkProps = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };

/**
 * next/link 래퍼. 내부 경로에 현재 언어 접두사를 붙인다 — `/report` 를 그대로 적으면
 * `/ja/report` 로 나간다. 외부 URL·앵커·mailto·`/api/…`·이미 접두사가 있는 경로는 그대로.
 * next/link 직접 import 는 eslint.config.mjs 가 막는다.
 */
export function Link({ href, ...rest }: LinkProps) {
  const locale = useLocale();
  return <NextLink href={localePath(locale, href)} {...rest} />;
}
