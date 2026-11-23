import { test, expect } from "vitest";
import { generateMetadata } from "./layout";

const params = (locale: string) => ({ params: Promise.resolve({ locale }) });

test("언어별 제목", async () => {
  expect((await generateMetadata(params("ko"))).title).toBe("프로젝트 사주");
  expect((await generateMetadata(params("en"))).title).toBe("Project Saju");
});

test("지원하지 않는 언어는 404", async () => {
  await expect(generateMetadata(params("xx"))).rejects.toThrow();
});

test("전화번호 자동 인식을 끈다 — iOS Safari 가 사업자등록번호를 tel 링크로 바꿔 하이드레이션을 깬다", async () => {
  expect((await generateMetadata(params("ko"))).formatDetection?.telephone).toBe(false);
});

test("공유 메타 — 절대 주소 기준과 언어별 og", async () => {
  const ja = await generateMetadata(params("ja"));
  expect(String(ja.metadataBase)).toBe("https://www.project-saju.com/");
  expect(ja.openGraph).toMatchObject({ siteName: "Project Saju", locale: "ja_JP", type: "website" });
  expect(ja.twitter).toMatchObject({ card: "summary" });
  expect((await generateMetadata(params("zh"))).openGraph).toMatchObject({ locale: "zh_CN" });
});

test("레이아웃은 og 제목·설명을 정하지 않는다 — 페이지 제목 대신 사이트 제목이 미리보기에 뜨게 된다", async () => {
  const ko = await generateMetadata(params("ko"));
  expect(ko.openGraph).toEqual({ type: "website", siteName: "프로젝트 사주", locale: "ko_KR" });
  expect(ko.twitter).toEqual({ card: "summary" });
});

test("레이아웃은 대체 URL 을 내지 않는다 — 모든 페이지가 같은 주소를 자기 것이라 주장하게 된다", async () => {
  expect((await generateMetadata(params("ja"))).alternates).toBeUndefined();
});
