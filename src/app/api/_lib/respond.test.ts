import { describe, it, expect } from "vitest";
import { t } from "@/i18n/messages/api";
import { apiError, isApiErrorBody, localizeBody, type ApiErrorBody } from "./respond";

describe("localizeBody", () => {
  it("오류 키를 그 언어의 문구로 바꾸고 code 에 키를 남긴다", () => {
    expect(localizeBody("en", { error: "unauthenticated" })).toEqual({
      code: "unauthenticated",
      error: t("en").errors.unauthenticated,
    });
  });

  it("보간 오류는 params 를 넣는다", () => {
    expect(localizeBody("ko", { error: "mapPeopleLimit", params: 50 })).toEqual({
      code: "mapPeopleLimit",
      error: "한 지도에는 최대 50명까지 추가할 수 있습니다",
    });
  });

  it("오류가 아닌 본문은 그대로", () => {
    expect(localizeBody("ja", { id: "1" })).toEqual({ id: "1" });
  });

  it("오류 본문의 다른 필드(kind 등)는 남긴다", () => {
    expect(localizeBody("ko", { error: "paymentNotConfirmed", kind: "mismatch" })).toEqual({
      code: "paymentNotConfirmed",
      error: t("ko").errors.paymentNotConfirmed,
      kind: "mismatch",
    });
  });

  it("모르는 키는 타입 에러이고, 런타임 가드도 거른다", () => {
    // @ts-expect-error — 사전에 없는 키
    const bad: ApiErrorBody = { error: "nope" };
    expect(isApiErrorBody(bad)).toBe(false);
    expect(localizeBody("ko", bad)).toEqual({ error: "nope" });
  });
});

describe("apiError", () => {
  it("status 와 언어별 본문을 가진 NextResponse", async () => {
    const res = apiError("ja", "invalidJson", 400);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ code: "invalidJson", error: t("ja").errors.invalidJson });
  });
});
