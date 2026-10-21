/**
 * 사전 네임스페이스의 런타임 검사 헬퍼. 타입(`ja: typeof ko`)이 1차 방어이고,
 * 이 함수들은 키 트리 일치와 빈 값을 테스트에서 한 번 더 본다.
 *
 * 배열은 객체처럼 들어간다(`chips.0`) — 튜플 길이가 다르면 키 트리가 달라진다.
 * 함수 리프는 본문(`toString()`)을 본다 — 보간 함수에 한국어가 남은 걸 잡으려면 그 길뿐이다.
 */
import { expect } from "vitest";

function isContainer(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/** 중첩 객체·배열을 `a.b.0` 경로 목록으로 편다(정렬됨). 함수와 문자열·null 은 리프다. */
export function keyTree(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isContainer(v)) out.push(...keyTree(v, path));
    else out.push(path);
  }
  return out.sort();
}

/** 값이 빈 문자열인 경로 목록. */
export function emptyLeaves(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isContainer(v)) out.push(...emptyLeaves(v, path));
    else if (v === "") out.push(path);
  }
  return out.sort();
}

const HANGUL = /\p{Script=Hangul}/u;

/** 리프 문자열, 또는 함수 본문에 한글이 든 경로 목록. 한자는 통과. */
export function hangulLeaves(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isContainer(v)) out.push(...hangulLeaves(v, path));
    else if (typeof v === "string" && HANGUL.test(v)) out.push(path);
    else if (typeof v === "function" && HANGUL.test(v.toString())) out.push(path);
  }
  return out.sort();
}

/**
 * 테스트 전용. 네임스페이스 테스트가 이 한 줄로 네 언어의 키 일치와 빈 값을 본다.
 * vitest 의 expect 를 쓰므로 런타임 코드에서 import 하지 않는다.
 */
export function expectParity(messages: Record<string, Record<string, unknown>>): void {
  const base = keyTree(messages.ko);
  for (const [locale, dict] of Object.entries(messages)) {
    expect(keyTree(dict), `${locale} 키 트리`).toEqual(base);
    expect(emptyLeaves(dict), `${locale} 빈 값`).toEqual([]);
  }
}
