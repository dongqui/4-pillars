import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { expectParity } from "../parity";
import { messages, t } from "./index";

describe("funnel 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    expectParity(messages);
  });

  it("이름이 비면 호칭 없이 자연스러운 문장 — 네 언어 모두 (ko 성별 제목의 \"회원님\" 폴백은 원문 그대로)", () => {
    for (const l of LOCALES) {
      const line = t(l).calculating.line("");
      expect(line).not.toMatch(/님|さん/);
      expect(line.trim().length).toBeGreaterThan(0);
      if (l !== "ko") expect(t(l).gender.title1("")).not.toMatch(/님|さん/);
    }
    expect(t("ko").calculating.line("지우")).toBe("지우님의 사주를 세우고 있어요");
    expect(t("ko").calculating.line("")).toBe("당신의 사주를 세우고 있어요");
  });

  it("검토 화면의 달력 라벨", () => {
    const r = t("ko").review;
    expect(r.calendarLabel("solar", false, "2020년 4월 1일")).toBe("양력 2020년 4월 1일");
    expect(r.calendarLabel("lunar", true, "2020년 4월 1일")).toBe("음력(윤달) 2020년 4월 1일");
    expect(r.calendarLabel("solar", false, null)).toBe("양력 -");
  });

  it("휠 열의 표기는 함수 — ko 는 '1995년', en 은 숫자만", () => {
    expect(t("ko").birth.wheel.year.format(1995)).toBe("1995년");
    expect(t("en").birth.wheel.year.format(1995)).toBe("1995");
    expect(t("ko").time.wheel.hour.format(4)).toBe("04시");
  });

  it("스테퍼는 여섯 단계 전부의 라벨을 가진다", () => {
    expect(Object.keys(t("ko").stepper).sort()).toEqual(["birth", "birthplace", "gender", "name", "review", "time"]);
  });
});
