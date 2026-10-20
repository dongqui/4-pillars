import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { getRedirectUrl, unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "./proxy";

function req(path: string, o: { cookie?: string; headers?: Record<string, string> } = {}) {
  const r = new NextRequest(new URL(path, "https://saju.example"), { headers: o.headers });
  if (o.cookie) r.cookies.set("locale", o.cookie);
  return r;
}

/** NextResponse.next({ request: { headers } }) 가 상류 요청 헤더를 싣는 내부 응답 헤더. */
const upstream = (res: Response, name: string) => res.headers.get(`x-middleware-request-${name}`);

describe("matcher", () => {
  it("페이지·api·루트는 잡고, _next 와 파일은 안 잡는다", () => {
    // /api 는 점이 있어도 잡아야 한다 — 안 잡히면 클라이언트가 보낸 x-locale 이 그대로 핸들러에 닿는다.
    for (const url of ["/", "/ja/report", "/report", "/api/saju", "/api/export/report.pdf", "/api"])
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
    for (const url of ["/_next/static/a.js", "/icon.svg", "/apple-icon.png"])
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
  });
});

describe("/", () => {
  it("쿠키가 있으면 그 언어로 302, 쿼리 유지", () => {
    const res = proxy(req("/?utm=x", { cookie: "ja" }));
    expect(res.status).toBe(302);
    expect(getRedirectUrl(res)).toBe("https://saju.example/ja?utm=x");
  });

  it("쿠키 없으면 접속 국가", () => {
    expect(getRedirectUrl(proxy(req("/", { headers: { "x-vercel-ip-country": "US" } })))).toBe(
      "https://saju.example/en",
    );
    expect(getRedirectUrl(proxy(req("/", { headers: { "x-vercel-ip-country": "KR" } })))).toBe(
      "https://saju.example/ko",
    );
  });

  it("국가도 없으면 Accept-Language, 그것도 없으면 ko", () => {
    expect(getRedirectUrl(proxy(req("/", { headers: { "accept-language": "zh-CN,zh;q=0.9" } })))).toBe(
      "https://saju.example/zh",
    );
    expect(getRedirectUrl(proxy(req("/")))).toBe("https://saju.example/ko");
  });
});

describe("접두사 있는 경로", () => {
  it("통과하며 x-locale 헤더를 얹고 쿠키를 갱신한다", () => {
    const res = proxy(req("/ja/report?profile=1", { headers: { "x-locale": "en" } }));
    expect(getRedirectUrl(res)).toBeNull();
    expect(upstream(res, "x-locale")).toBe("ja");
    expect(res.cookies.get("locale")?.value).toBe("ja");
    expect(res.cookies.get("locale")?.maxAge).toBe(31536000);
    expect(res.cookies.get("locale")?.path).toBe("/");
  });

  it("/ko 와 /ko/ 도 통과", () => {
    expect(getRedirectUrl(proxy(req("/ko")))).toBeNull();
    expect(getRedirectUrl(proxy(req("/ko/")))).toBeNull();
  });
});

describe("접두사 없는 경로", () => {
  it("쿠키 언어로 301, 없으면 ko", () => {
    const a = proxy(req("/map/abc?x=1", { cookie: "ja" }));
    expect(a.status).toBe(301);
    expect(getRedirectUrl(a)).toBe("https://saju.example/ja/map/abc?x=1");
    expect(getRedirectUrl(proxy(req("/report")))).toBe("https://saju.example/ko/report");
    expect(getRedirectUrl(proxy(req("/japan")))).toBe("https://saju.example/ko/japan");
  });
});

describe("/api", () => {
  it("재작성 없이 쿠키에서 x-locale 만 얹고, 클라이언트가 보낸 x-locale 은 덮어쓴다", () => {
    const res = proxy(req("/api/saju", { cookie: "ja", headers: { "x-locale": "en" } }));
    expect(getRedirectUrl(res)).toBeNull();
    expect(upstream(res, "x-locale")).toBe("ja");
    expect(res.cookies.get("locale")).toBeUndefined();
    expect(upstream(proxy(req("/api/saju")), "x-locale")).toBe("ko");
  });
});
