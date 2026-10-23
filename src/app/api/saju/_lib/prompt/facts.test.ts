import { describe, it, expect } from "vitest";
import { analyze } from "@/lib/saju-core";
import { chartKey } from "../key";
import { chartFacts } from "./facts";

const analysis = analyze({ year: 1990, month: 5, day: 15, hour: 10, gender: "male" });

describe("chartFacts", () => {
  it("원국·오행·신강약·용신을 담는다", () => {
    const facts = chartFacts(analysis);
    expect(facts).toContain("일간:");
    expect(facts).toContain("년주");
    expect(facts).toContain("월주");
    expect(facts).toContain("일주");
    expect(facts).toContain("오행 분포:");
    expect(facts).toContain("십성 분포:");
    expect(facts).toContain("신강약:");
    expect(facts).toContain("용신:");
  });

  // 이 섹션들은 chartKey(4기둥+성별)로만 캐시된다. 생년월일이 프롬프트에 섞이면
  // 그 서술이 같은 원국을 가진 다른 사람에게 그대로 나간다.
  it("생년월일·시각이 새지 않는다", () => {
    const facts = chartFacts(analysis);
    expect(facts).not.toContain("1990");
    expect(facts).not.toContain("5월");
    expect(facts).not.toContain("15일");
    expect(facts).not.toContain("10시");
  });

  it("chartKey 가 같으면 사실 블록도 같다", () => {
    // 같은 시주 안에서 분만 다르면 4기둥이 같다 = 캐시를 공유한다.
    const other = analyze({ year: 1990, month: 5, day: 15, hour: 10, minute: 45, gender: "male" });
    expect(chartKey(other.chart)).toBe(chartKey(analysis.chart));
    expect(chartFacts(other)).toBe(chartFacts(analysis));
  });

  it("성별이 다르면 사실 블록도 다르다", () => {
    const female = analyze({ year: 1990, month: 5, day: 15, hour: 10, gender: "female" });
    expect(chartFacts(female)).not.toBe(chartFacts(analysis));
  });

  it("시주가 없으면 빈 자리임을 알린다", () => {
    const noHour = analyze({ year: 1990, month: 5, day: 15, gender: "male" });
    const facts = chartFacts(noHour);
    expect(facts).toContain("시주: 없음");
    expect(facts).toContain("총 6자");
  });
});

describe("chartFacts — 언어별 용어표", () => {
  // 스펙 §5: 간지·명리 용어는 그 언어 사전 표기로. ko 는 글자 하나 안 바뀐다.
  it("ko 는 옵션을 줘도 기존 출력과 같다", () => {
    expect(chartFacts(analysis, { locale: "ko" })).toBe(chartFacts(analysis));
    expect(chartFacts(analysis, { locale: "ko", label: "나" })).toBe(chartFacts(analysis, "나"));
  });

  it("ja 는 간지가 한자고 일간·십성이 사전 표기다", () => {
    const s = chartFacts(analysis, { locale: "ja" });
    expect(s).toContain("日干:");
    expect(s).toContain("[사실 · 원국]"); // 헤더 라벨은 지시문 쪽이라 한국어
    for (const p of [analysis.chart.year, analysis.chart.month, analysis.chart.day]) {
      expect(s).toContain(p.hanja);
      expect(s).not.toContain(p.korean);
    }
    expect(s).toMatch(/比肩|劫財|食神|傷官|偏財|正財|偏官|正官|偏印|印綬/);
    expect(s).not.toMatch(/비견|겁재|식신|상관|편재|정재|편관|정관|편인|정인/);
  });

  it("en 은 간지를 한자 + 핀인으로 적고 용어는 영문이다", () => {
    const s = chartFacts(analysis, { locale: "en" });
    expect(s).toMatch(/[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥] \([A-Z][a-z]+-[A-Z][a-z]+\)/);
    expect(s).toContain("Day Master:");
    expect(s).toContain("Wood");
  });

  it("zh 는 간체 표기다", () => {
    const s = chartFacts(analysis, { locale: "zh" });
    expect(s).toMatch(/日干:|日主:/);
    expect(s).not.toMatch(/비견|겁재|정재/);
  });
});
