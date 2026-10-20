import { describe, it, expect, vi } from "vitest";

const h = vi.hoisted(() => ({ value: null as string | null }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(h.value ? { "x-locale": h.value } : {}),
}));

import { getLocale } from "./server";

describe("getLocale", () => {
  it("x-locale 헤더를 읽는다", async () => {
    h.value = "ja";
    expect(await getLocale()).toBe("ja");
  });

  it("없거나 이상하면 ko", async () => {
    h.value = null;
    expect(await getLocale()).toBe("ko");
    h.value = "xx";
    expect(await getLocale()).toBe("ko");
  });
});
