import { test, expect, vi } from "vitest";
import { SITE_URL } from "@/lib/site";

// 랜딩 모듈은 세션을 읽는다(쿠키) — 메타만 보는 테스트라 세션은 없는 것으로 둔다.
vi.mock("@/lib/auth/session", () => ({ getSession: async () => null }));
// 언어를 전부 연 상태로 본다 — 닫았을 때 빠지는 것은 i18n/seo.test.ts 가 본다.
vi.mock("@/i18n/closed", () => ({ closedLocales: () => [] }));

const props = (locale: string) => ({ params: Promise.resolve({ locale }) });

test("랜딩은 자기 언어의 canonical 과 네 언어 대체 URL 을 낸다", async () => {
  const { generateMetadata } = await import("./page");
  const m = await generateMetadata(props("ja"));
  expect(m.alternates?.canonical).toBe(`${SITE_URL}/ja`);
  expect(m.alternates?.languages).toEqual({
    ko: `${SITE_URL}/ko`,
    ja: `${SITE_URL}/ja`,
    en: `${SITE_URL}/en`,
    "zh-Hans": `${SITE_URL}/zh`,
    "x-default": `${SITE_URL}/ko`,
  });
});

test("지원하지 않는 언어는 404", async () => {
  const { generateMetadata } = await import("./page");
  await expect(generateMetadata(props("xx"))).rejects.toMatchObject({ digest: expect.stringContaining("404") });
});
