import { describe, it, expect } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";
import { emptyLeaves, hangulLeaves } from "@/i18n/messages/parity";
import { STYLE, styleBlock, termsOf } from "./index";

describe("문체 블록", () => {
  // expectParity 는 배열을 튜플로 보고 길이까지 맞추는데, 어미 예시·추가 금지어는 언어마다
  // 개수가 달라도 된다. 키 집합(타입이 이미 강제)과 빈 값만 본다.
  it("네 언어의 키가 같고 빈 값이 없다", () => {
    const keys = (l: (typeof LOCALES)[number]) => Object.keys(STYLE[l]).sort();
    for (const l of LOCALES) {
      expect(keys(l), l).toEqual(keys("ko"));
      expect(emptyLeaves(STYLE[l]), l).toEqual([]);
      for (const arr of [STYLE[l].hedging, STYLE[l].forbiddenEndings, STYLE[l].plainExamples, STYLE[l].matchHedging, STYLE[l].matchForbidden, STYLE[l].flowHedging, STYLE[l].counselExamples]) {
        expect(arr.length, l).toBeGreaterThan(0);
      }
    }
  });

  // ja·en·zh 의 문체 값은 그 언어의 예시 어미·호칭이다. 한글이 남아 있으면 ko 를 베낀 것이다.
  // 단, register·address 처럼 "한국어 지시문 + 그 언어 예시" 로 적는 필드는 한국어 지시문을
  // 품으므로, 한글이 없어야 하는 것은 예시 배열 쪽이다.
  it("ja·en·zh 의 어미·호칭·예시 배열에 한글이 없다", () => {
    for (const l of ["ja", "en", "zh"] as const) {
      const s = STYLE[l];
      const leafy = {
        hedging: s.hedging, forbiddenEndings: s.forbiddenEndings, plainExamples: s.plainExamples,
        matchHedging: s.matchHedging, matchForbidden: s.matchForbidden, flowHedging: s.flowHedging,
        counselExamples: s.counselExamples, addressWords: s.addressWords, elementsPhrase: s.elementsPhrase,
      };
      expect(hangulLeaves(leafy), l).toEqual([]);
    }
  });

  it("금지 용어는 사전의 핵심 용어를 전부 품는다", () => {
    for (const l of LOCALES) {
      const c = common(l).terms;
      const core = [c.dayMaster, c.tenGods, c.fiveElements, c.chart, c.daeun, c.sewun, c.yongsin, c.huisin, ...Object.values(c.tenGod), ...Object.values(c.tenGodGroup)];
      for (const term of core) expect(termsOf(l), `${l}: ${term}`).toContain(term);
    }
  });

  it("ko 금지 용어는 옛 상담 측정기의 목록을 전부 품는다", () => {
    for (const term of ["일간", "비견", "비겁", "오행", "십성", "천간", "지지", "원국", "신강", "신약", "용신", "희신", "설기", "대운", "세운", "월운", "합충"]) {
      expect(termsOf("ko")).toContain(term);
    }
    expect(termsOf("ko")).not.toContain("중화"); // "중화요리" 같은 일상어라 세지 않는다
  });

  it("styleBlock 은 그 언어의 문체 줄을 품고 다른 언어의 것은 품지 않는다", () => {
    expect(styleBlock("ja")).toContain(STYLE.ja.register);
    expect(styleBlock("ja")).not.toContain("해요체");
    expect(styleBlock("en")).toContain("Wood, Fire, Earth, Metal, Water");
  });

  it("위기 안내: ko 109, en 은 번호 없이, 번호가 있으면 note 에 그대로 들어 있다", () => {
    expect(STYLE.ko.crisis.hotline).toBe("109");
    expect(STYLE.en.crisis.hotline).toBeNull();
    for (const l of LOCALES) {
      const { hotline, note } = STYLE[l].crisis;
      if (hotline) expect(note, l).toContain(hotline);
      else expect(note, l).not.toMatch(/\d{3,}/); // 번호 없는 언어의 안내문에 숫자가 있으면 지어낸 번호다
    }
  });
});
