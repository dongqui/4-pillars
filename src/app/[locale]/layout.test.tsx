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
