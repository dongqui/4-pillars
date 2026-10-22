import { describe, it, expect } from "vitest";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("api 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("기존 기계 코드는 키 이름 그대로 사용자 문구를 가진다", () => {
    expect(t("ko").errors.unauthenticated).toBe("로그인이 필요합니다");
    expect(t("ko").errors.invalidJson).toBe("요청 본문이 유효한 JSON이 아닙니다");
    expect(typeof t("en").errors.flow_v2_pending_busy).toBe("string");
  });

  it("상한 오류는 숫자를 보간한다 — 네 언어", () => {
    for (const l of ["ko", "ja", "en", "zh"] as const) {
      expect(t(l).errors.mapPeopleLimit(50)).toContain("50");
      expect(t(l).errors.limit(20)).toContain("20");
      expect(t(l).errors.counterpartLimit(30)).toContain("30");
    }
    expect(t("ko").errors.mapPeopleLimit(50)).toBe("한 지도에는 최대 50명까지 추가할 수 있습니다");
  });
});
