import { describe, it, expect } from "vitest";
import { hangulLeaves } from "./parity";
import { messages as common } from "./common";
import { messages as loading } from "./loading";
import { messages as picker } from "./picker";
import { messages as menu } from "./menu";
import { messages as country } from "./country";
import { messages as landing } from "./landing";
import { messages as support } from "./support";
import { messages as funnel } from "./funnel";
import { messages as reveal } from "./reveal";
import { messages as report } from "./report";
import { messages as map } from "./map";
import { messages as match } from "./match";
import { messages as consult } from "./consult";
import { messages as home } from "./home";
import { messages as login } from "./login";
import { messages as checkout } from "./checkout";
import { messages as flow } from "./flow";
import { messages as saju } from "./saju";
import { messages as relations } from "./relations";
import { messages as characters } from "./characters";
import { messages as api } from "./api";

/**
 * ko 외 사전에 한글이 남아 있으면 번역이 빠진 것이다. 한자(甲·五行)는 통과한다.
 * 네임스페이스가 늘면 여기 한 줄 추가한다 — 자동 수집을 하지 않는 이유는 import 목록이
 * 곧 "번역이 끝난 네임스페이스" 의 명시적 선언이기 때문이다.
 */
const NAMESPACES = { common, loading, picker, menu, country, landing, support, funnel, reveal, report, map, match, consult, home, login, checkout, flow, saju, relations, characters, api } as const;

const NON_KO = ["ja", "en", "zh"] as const;

describe("ko 외 사전에 한글이 없다", () => {
  for (const [name, m] of Object.entries(NAMESPACES)) {
    for (const l of NON_KO) {
      it(`${name}.${l}`, () => {
        expect(hangulLeaves(m[l])).toEqual([]);
      });
    }
  }
});
