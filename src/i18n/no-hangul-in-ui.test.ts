import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * 화면 코드에 남은 한글 리터럴을 잡는다 (스펙 §6). 주석을 벗긴 뒤 한글이 남으면 그 문구는
 * 아직 사전으로 옮겨지지 않은 것이다. 사람이 찾는 대신 테스트가 찾는다 — 라우트 밖
 * src/lib 에서 조립돼 화면에 나가는 문구가 리뷰에서 넷이나 나왔다.
 *
 * 허용 목록은 저장소 상대 경로(POSIX 구분자). 폴더는 끝에 `/`. 두 묶음이다:
 *  - 영구: 번역 대상이 아닌 것(법률·목·픽스처·엔진 키·프롬프트·결제·서버 전용 오류).
 *  - 단계별: 아직 안 옮긴 것. 각 단계가 자기 줄을 지운다. 완료 시점엔 영구 목록만 남는다.
 */
const ROOT = join(__dirname, "..");
const SCAN = ["app/[locale]", "app/api", "components", "lib"].map((p) => join(ROOT, p));

// 영구
const PERMANENT: readonly string[] = [
  "src/app/[locale]/(legal)/",
  "src/app/[locale]/map/_data/mock-people.ts",
  // 엔진: 한글 리터럴이 타입이자 키다. 표시명은 saju·characters·relations 어댑터가 뺀다.
  "src/lib/saju-core/",
  // P4: 프롬프트·지시문.
  "src/lib/consultations/",
  "src/lib/matches/relation-copy.ts",
  "src/lib/matches/relation-types.ts",
  // 평가 스크립트(scripts/locale-sample-eval.mts)의 진단 문구 — 운영자용, 화면에 안 나간다.
  "src/lib/llm/script-check.ts",
  // 서버 전용 — throw new Error 의 개발자 메시지. body.error 로 흘리는 곳은 C 가 오류 키로 바꾼다.
  "src/lib/db.ts",
  "src/lib/redis.ts",
  // 결제 제공자 클라이언트의 오류 클래스 메시지(super(…)·throw new XxxError). 호출자가 503·실패 기록으로
  // 옮길 뿐 화면에 내지 않는다. 통화 표기·상품명은 사전(common.price·common.tickets)으로 옮겼다.
  "src/lib/payments/portone.ts",
  "src/lib/payments/paddle.ts",
  "src/lib/auth/",
  "src/lib/drafts/",
  "src/lib/characters/",
  "src/lib/company.ts",
  "src/lib/flows/store.ts",
  "src/lib/flows/revisions.ts",
  "src/lib/flows/rate-limit.ts",
  "src/lib/flows/tickets.ts",
  "src/lib/matches/store.ts",
  "src/lib/matches/tickets.ts",
  "src/lib/matches/rate-limit.ts",
  "src/lib/matches/access.ts",
  "src/lib/maps/store.ts",
  "src/lib/maps/input.ts",
  "src/lib/maps/types.ts",
  "src/lib/profiles/store.ts",
  "src/lib/profiles/input.ts",
  "src/lib/profiles/param.ts",
  "src/lib/profiles/deleted.ts",
  "src/lib/profiles/to-birth-input.ts",
  "src/lib/reports/rate-limit.ts",
  "src/lib/tickets/",
  "src/lib/nav/",
  "src/lib/regions.ts",
  "src/lib/countries.ts",
  // P4: API 의 프롬프트·섹션 레지스트리·생성기·채점. 핸들러의 사용자용 오류는 C 가 키로 바꿨다.
  "src/app/api/saju/_lib/prompt/",
  "src/app/api/saju/_lib/sections/",
  "src/app/api/matches/_lib/prompt/",
  "src/app/api/matches/_lib/sections/",
  "src/app/api/flows/_lib/prompt/",
  "src/app/api/flows/_lib/sections/",
  "src/app/api/flows/_lib/v2/",
  "src/app/api/flows/_lib/pivots.ts",
  "src/app/api/flows/_lib/score.ts",
  "src/app/api/flows/_lib/month-scores.ts",
  "src/app/api/saju/_lib/generator.ts",
  "src/app/api/saju/_lib/generate.ts",
  "src/app/api/saju/_lib/produce.ts",
  "src/app/api/saju/_lib/prompted.ts",
  "src/app/api/saju/_lib/deepseek.ts",
  "src/app/api/saju/_lib/input.ts",
  "src/app/api/matches/_lib/generator.ts",
  "src/app/api/matches/_lib/gated-generator.ts",
  "src/app/api/matches/_lib/produce.ts",
  "src/app/api/flows/_lib/generator.ts",
  "src/app/api/flows/_lib/gated-generator.ts",
  "src/app/api/flows/_lib/produce.ts",
  // 운영자용: 포트원 웹훅 reason, 환불 티켓의 admin_note, 캐시 복호 실패 로그(여러 줄 console).
  "src/app/api/refunds/_lib/handler.ts",
  "src/app/api/flows/_lib/store.ts",
  "src/app/api/payments/webhook/",
  // 운영자용: Paddle 환불 거절 티켓의 admin_note·메일 본문.
  "src/app/api/payments/paddle/webhook/_lib/refund-rejected.ts",
  // P6: 메일 템플릿.
  "src/lib/support/mail.ts",
  // 운영자가 읽는 티켓·메일 라벨 — 한국어 고정.
  "src/lib/support/label.ts",
  // 환불 사유의 정식 값(REFUND_REASONS) — DB·API 값이지 표시가 아니다. 표시는 support 사전.
  "src/lib/support/types.ts",
  // 한글 간지가 객체 키인 색 토큰 — 표시가 아니다.
  "src/components/character-card/tokens.ts",
  "src/app/[locale]/map/_data/saju-colors.ts",
];

// 단계별 — 옮기면 지운다.
const PENDING: readonly string[] = [
];

const ALLOWED: readonly string[] = [...PERMANENT, ...PENDING];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.(test|fixture)\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

function rel(file: string): string {
  return file.slice(ROOT.length - "src".length).replaceAll("\\", "/");
}

function isAllowed(path: string): boolean {
  return ALLOWED.some((a) => (a.endsWith("/") ? path.startsWith(a) : path === a));
}

/**
 * 블록 주석·줄 주석·JSX 주석을 벗긴다. 문자열 안의 `//` 까지 정확히 가르진 않는다 — URL 은
 * 한글이 없다. `console.*` 줄은 개발자용 텍스트라 같이 벗긴다. `throw new Error(` 줄은
 * **서버 모듈에서만** 벗긴다 — 클라이언트("use client") 의 throw 는 `setError(e.message)` 로
 * 사용자에게 그대로 보이는 경우가 있다(checkout/_hooks/use-payment.ts). 서버의 사용자용
 * 오류는 handler 의 body.error 이고 그쪽은 C 가 오류 키로 바꾼다.
 */
function stripComments(src: string): string {
  const isClient = /^\s*["']use client["']/m.test(src);
  const stripped = src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1")
    .replace(/^.*\bconsole\.\w+\(.*$/gm, "");
  return isClient ? stripped : stripped.replace(/^.*\bthrow new Error\(.*$/gm, "");
}

function firstHangulLine(src: string): string | null {
  const lines = stripComments(src).split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (/\p{Script=Hangul}/u.test(lines[i])) return `${i + 1}: ${lines[i].trim()}`;
  }
  return null;
}

describe("화면 코드에 한글 리터럴이 남아 있지 않다", () => {
  const files = SCAN.flatMap((d) => walk(d));

  it("허용 목록 밖의 파일에 한글이 없다 — 사전으로 옮긴다", () => {
    const hits: string[] = [];
    for (const file of files) {
      const path = rel(file);
      if (isAllowed(path)) continue;
      const hit = firstHangulLine(readFileSync(file, "utf8"));
      if (hit) hits.push(`${path}:${hit}`);
    }
    expect(hits).toEqual([]);
  });

  it("단계별 허용 목록의 파일은 존재하고 아직 한글이 있다 — 옮겼으면 목록에서 지운다", () => {
    const stale: string[] = [];
    for (const a of PENDING) {
      const abs = join(ROOT, "..", a);
      if (!existsSync(abs)) {
        stale.push(`${a} (없음)`);
        continue;
      }
      if (a.endsWith("/")) continue;
      if (!firstHangulLine(readFileSync(abs, "utf8"))) stale.push(`${a} (한글 없음)`);
    }
    expect(stale).toEqual([]);
  });

  it("허용 목록은 POSIX 구분자이고 중복이 없다", () => {
    expect(ALLOWED.filter((a) => a.includes("\\"))).toEqual([]);
    expect(new Set(ALLOWED).size).toBe(ALLOWED.length);
  });
});
