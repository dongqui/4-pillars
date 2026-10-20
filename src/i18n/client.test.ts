import { describe, it, expect, vi } from "vitest";

const p = vi.hoisted(() => ({ value: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => p.value }));

import { useLocale } from "./client";

describe("useLocale", () => {
  it("경로 접두사를 읽는다", () => {
    p.value = "/zh/map/abc";
    expect(useLocale()).toBe("zh");
  });

  it("접두사가 없으면 ko", () => {
    p.value = "/report";
    expect(useLocale()).toBe("ko");
  });
});
