import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * 언어 접두사 없는 내부 경로 리터럴을 잡는다. `<Link href="/report">` 는 래퍼가 접두사를
 * 붙이므로 허용하지만, redirect·router.push·NextResponse.redirect(new URL(…))·날 <a> 는
 * 문자열이 그대로 나가므로 `localePath(locale, …)` 를 거쳐야 한다. `/api/…` 는 기계
 * 엔드포인트라 예외다.
 */
const ROOT = join(__dirname, "..");
// `/${…}` 로 시작하는 템플릿은 접두사를 변수로 넣는 자리(proxy)라 제외한다.
const PATTERNS = [
  /\b(?:redirect|router\.push|router\.replace)\(\s*[`"']\/(?!api\/|\$\{)/,
  /new URL\(\s*[`"']\/(?!api\/|\$\{)/,
  /<a\s[^>]*href=[`"']\/(?!api\/|\$\{)/,
  // 변수를 넘기는 자리도 본다 — 상수로 빼거나 식별자로 넘기면 위 셋을 우연히 피한다.
  // router.push(x) 는 localePath(...) 로 감싼 인자만 허용한다.
  /\brouter\.(?:push|replace)\(\s*(?!localePath\()[A-Za-z_$]/,
  // 날 <a href={식}> 은 tel·mailto·앵커·/api·localePath(...) 만 허용한다.
  /<a\s[^>]*href=\{(?![`'"](?:tel:|mailto:|#)|[`'"]\/api\/|localePath\()/,
  // 공유 링크처럼 origin 에 경로를 이어 붙이는 자리.
  /location\.origin\}\//,
];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== "i18n") walk(p, out);
    } else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) {
      out.push(p);
    }
  }
  return out;
}

describe("언어 접두사 없는 내부 경로 리터럴", () => {
  it("redirect·push·replace·new URL·날 앵커에 없다 — localePath 를 쓴다", () => {
    const hits: string[] = [];
    for (const file of walk(ROOT)) {
      const src = readFileSync(file, "utf8");
      for (const re of PATTERNS) {
        if (re.test(src)) hits.push(`${file.slice(ROOT.length)}: ${re}`);
      }
    }
    expect(hits).toEqual([]);
  });
});
