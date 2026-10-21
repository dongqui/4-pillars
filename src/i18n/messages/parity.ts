/**
 * 사전 네임스페이스의 런타임 검사 헬퍼. 타입(`ja: typeof ko`)이 1차 방어이고,
 * 이 함수들은 키 트리 일치와 빈 값을 테스트에서 한 번 더 본다.
 */
import { expect } from "vitest";

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** 중첩 객체를 `a.b.c` 경로 목록으로 편다(정렬됨). 함수와 문자열은 리프다. */
export function keyTree(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isRecord(v)) out.push(...keyTree(v, path));
    else out.push(path);
  }
  return out.sort();
}

/** 값이 빈 문자열인 경로 목록. */
export function emptyLeaves(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isRecord(v)) out.push(...emptyLeaves(v, path));
    else if (v === "") out.push(path);
  }
  return out.sort();
}

/** 리프 문자열에 한글이 든 경로 목록. 함수 리프는 건너뛴다(인자 없이 부를 수 없다). 한자는 통과. */
export function hangulLeaves(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isRecord(v)) out.push(...hangulLeaves(v, path));
    else if (typeof v === "string" && /\p{Script=Hangul}/u.test(v)) out.push(path);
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
