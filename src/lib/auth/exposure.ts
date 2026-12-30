import type { Locale } from "@/i18n/locales";
import { PROVIDERS, type ProviderId } from "./providers";

/**
 * 언어별로 **로그인 화면에 내놓는** 공급자와 그 순서. 그 시장 사람이 실제로 가진 계정을 앞에 둔다.
 *
 * 화면만 가른다 — `/api/auth/login/[provider]` 는 등록된 공급자를 전부 받는다
 * (카카오 계정이 있는 사람이 /ja 에서 주소로 직접 들어오는 것을 막을 이유가 없다).
 *
 * ko 에 LINE 이 없는 것은 의도다: 2026-09-10 에 ko 로그인에서 뺐다(e28dbb1).
 * zh 는 Google 뿐인데 중국 본토에서는 Google 이 막혀 있다 — 그래서 2026-12-30 에 zh 를 닫았다
 * (`i18n/closed.ts`). 본토용 수단이 생기면 이 표에 더하고 스위치를 연다.
 */
export const LOGIN_PROVIDERS: Record<Locale, readonly ProviderId[]> = {
  ko: ["kakao", "google"],
  ja: ["line", "google"],
  en: ["google"],
  zh: ["google"],
};

type Env = Record<string, string | undefined>;

/**
 * 그 언어의 로그인 버튼 목록. 표에서 **클라이언트 ID 가 설정된** 공급자만 남긴다 —
 * 키 없는 공급자의 버튼은 눌러야 실패를 알게 된다.
 *
 * 기준은 로그인 라우트(`/api/auth/login/[provider]`)와 같다: 그쪽이 ID 만 보고 연다.
 * 시크릿은 보지 않는다 — 카카오는 시크릿 없이도 도는 설정이라(.env.example "(선택)"),
 * 시크릿까지 요구하면 멀쩡히 되는 버튼이 사라진다.
 */
export function loginProvidersFor(locale: Locale, env: Env = process.env): ProviderId[] {
  return LOGIN_PROVIDERS[locale].filter((id) => Boolean(env[PROVIDERS[id].clientIdEnv]));
}
