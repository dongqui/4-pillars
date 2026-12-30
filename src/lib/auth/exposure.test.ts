import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { LOGIN_PROVIDERS, loginProvidersFor } from "./exposure";
import { PROVIDERS } from "./providers";

/** 세 공급자의 키가 전부 있는 환경. */
const FULL = Object.fromEntries(
  Object.values(PROVIDERS).flatMap((p) => [
    [p.clientIdEnv, "id"],
    [p.clientSecretEnv, "secret"],
  ]),
);

describe("loginProvidersFor", () => {
  it("ko 는 지금 화면 그대로 — 카카오, Google 순서", () => {
    expect(loginProvidersFor("ko", FULL)).toEqual(["kakao", "google"]);
  });

  it("ja 는 LINE 이 먼저, 카카오는 없다", () => {
    expect(loginProvidersFor("ja", FULL)).toEqual(["line", "google"]);
  });

  it("en·zh 는 Google 만", () => {
    expect(loginProvidersFor("en", FULL)).toEqual(["google"]);
    expect(loginProvidersFor("zh", FULL)).toEqual(["google"]);
  });

  it("키가 없는 공급자는 버튼을 내지 않는다 — 눌러서 500 나는 버튼보다 낫다", () => {
    const noLine: Record<string, string> = { ...FULL };
    delete noLine.LINE_CLIENT_ID;
    expect(loginProvidersFor("ja", noLine)).toEqual(["google"]);
    expect(loginProvidersFor("ja", { ...FULL, LINE_CLIENT_ID: "" })).toEqual(["google"]);
    expect(loginProvidersFor("ko", {})).toEqual([]);
  });

  it("시크릿은 보지 않는다 — 로그인 라우트와 같은 기준이고, 카카오는 시크릿 없이도 돈다", () => {
    const noKakaoSecret: Record<string, string> = { ...FULL };
    delete noKakaoSecret.KAKAO_CLIENT_SECRET;
    expect(loginProvidersFor("ko", noKakaoSecret)).toEqual(["kakao", "google"]);
  });

  it("표는 네 언어를 다 갖고 등록된 공급자만 적는다", () => {
    for (const l of LOCALES) {
      expect(LOGIN_PROVIDERS[l].length, l).toBeGreaterThan(0);
      for (const id of LOGIN_PROVIDERS[l]) expect(PROVIDERS[id], `${l}/${id}`).toBeDefined();
    }
  });
});
