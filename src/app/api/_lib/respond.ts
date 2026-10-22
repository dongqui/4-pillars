import { NextResponse } from "next/server";
import type { Locale } from "@/i18n/locales";
import { t, type ApiErrorKey, type ApiMessages } from "@/i18n/messages/api";

export type { ApiErrorKey };

type Errors = ApiMessages["errors"];

/**
 * 핸들러가 돌려주는 오류 본문. 핸들러는 요청 객체(언어)를 모르므로 키만 돌려주고(스펙 §4),
 * 라우트가 `localizeBody` 로 문구를 붙인다.
 *
 * 키별 판별 유니온이다: 사전 값이 함수인 키(상한 오류)는 `params` 가 필수이고, 문자열인 키는
 * `params` 를 못 싣는다 — 보간 인자를 빠뜨려 "최대 0명" 이 나가는 실수를 타입이 막는다.
 */
export type ApiErrorBody = {
  [K in ApiErrorKey]: Errors[K] extends (n: number) => string
    ? { error: K; params: number }
    : { error: K; params?: never };
}[ApiErrorKey];

/** 와이어 본문: 문구(`error`)와 키(`code`). 클라이언트는 문구를 보여주고 기계 분기는 code 로 한다. */
export interface ApiErrorWire {
  code: ApiErrorKey;
  error: string;
}

export function isApiErrorBody(body: unknown): body is ApiErrorBody {
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof (body as { error: unknown }).error === "string" &&
    Object.hasOwn(t("ko").errors, (body as { error: string }).error)
  );
}

function message(locale: Locale, body: ApiErrorBody): string {
  const v = t(locale).errors[body.error];
  return typeof v === "function" ? v(body.params ?? 0) : v;
}

/** 오류 본문이면 문구를 붙여 와이어 모양으로, 아니면 그대로. `error`·`params` 외의 필드는 남긴다. */
export function localizeBody<T>(locale: Locale, body: T): T | (ApiErrorWire & Record<string, unknown>) {
  if (!isApiErrorBody(body)) return body;
  const { error, params: _params, ...rest } = body as ApiErrorBody & Record<string, unknown>;
  return { ...rest, code: error, error: message(locale, body) };
}

/** 핸들러 밖(라우트 층)에서 만드는 오류 — JSON 파싱 실패·500 폴백·401. */
export function apiError(locale: Locale, key: ApiErrorKey, status: number, params?: number): NextResponse {
  return NextResponse.json(localizeBody(locale, { error: key, params } as ApiErrorBody), { status });
}
