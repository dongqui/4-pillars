/**
 * 사전 네임스페이스의 런타임 검사 헬퍼. 타입(`ja: typeof ko`)이 1차 방어이고,
 * 이 함수들은 키 트리 일치와 빈 값을 테스트에서 한 번 더 본다.
 */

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
