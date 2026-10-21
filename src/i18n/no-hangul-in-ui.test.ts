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
const SCAN = ["app/[locale]", "components", "lib"].map((p) => join(ROOT, p));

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
  // P5: 통화·상품명.
  "src/lib/payments/",
  // 서버 전용 — throw new Error 의 개발자 메시지. body.error 로 흘리는 곳은 C 가 오류 키로 바꾼다.
  "src/lib/db.ts",
  "src/lib/redis.ts",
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
  // P6: 메일 템플릿.
  "src/lib/support/mail.ts",
  // 한글 간지가 객체 키인 색 토큰 — 표시가 아니다.
  "src/components/character-card/tokens.ts",
  "src/app/[locale]/map/_data/saju-colors.ts",
];

// 단계별 — 옮기면 지운다.
const PENDING: readonly string[] = [
  // A — 이 계획이 지운다
  "src/app/[locale]/_components/CharacterCardStack.tsx",
  "src/app/[locale]/_components/CharacterSection.tsx",
  "src/app/[locale]/_components/FooterCta.tsx",
  "src/app/[locale]/_components/Hero.tsx",
  "src/app/[locale]/_components/LandingNav.tsx",
  "src/app/[locale]/_components/MenuSection.tsx",
  "src/app/[locale]/_components/ReportPreview.tsx",
  "src/app/[locale]/_components/TrustSection.tsx",
  "src/app/[locale]/_components/UserMenu.tsx",
  "src/app/[locale]/_lib/catalog.ts",
  "src/app/[locale]/funnel/_components/CalculatingScreen.tsx",
  "src/app/[locale]/funnel/_components/FunnelFooter.tsx",
  "src/app/[locale]/funnel/_components/FunnelLayout.tsx",
  "src/app/[locale]/funnel/_components/LeaveConfirmDialog.tsx",
  "src/app/[locale]/funnel/_components/Stepper.tsx",
  "src/app/[locale]/funnel/_components/steps/BirthDateStep.tsx",
  "src/app/[locale]/funnel/_components/steps/BirthPlaceStep.tsx",
  "src/app/[locale]/funnel/_components/steps/BirthTimeStep.tsx",
  "src/app/[locale]/funnel/_components/steps/GenderStep.tsx",
  "src/app/[locale]/funnel/_components/steps/NameStep.tsx",
  "src/app/[locale]/funnel/_components/steps/ReviewStep.tsx",
  "src/app/[locale]/funnel/_lib/date.ts",
  "src/app/[locale]/report/_components/ChartEvidence.tsx",
  "src/app/[locale]/report/_components/CompatibilitySection.tsx",
  "src/app/[locale]/report/_components/EnvironmentSection.tsx",
  "src/app/[locale]/report/_components/LockedSections.tsx",
  "src/app/[locale]/report/_components/OuterInnerSection.tsx",
  "src/app/[locale]/report/_components/RelatingSection.tsx",
  "src/app/[locale]/report/_components/ReportError.tsx",
  "src/app/[locale]/report/_components/ReportRateLimited.tsx",
  "src/app/[locale]/report/_components/ReportShell.tsx",
  "src/app/[locale]/report/_hooks/use-unlock.ts",
  "src/app/[locale]/report/_lib/evidence.ts",
  "src/app/[locale]/report/_lib/to-meta.ts",
  "src/app/[locale]/reveal/_components/Reveal.tsx",
  "src/components/AppMenu.tsx",
  "src/components/BrandLogo.tsx",
  "src/components/CountryCombobox.tsx",
  "src/components/PersonPicker.tsx",
  "src/components/TimeZoneSelect.tsx",
  "src/components/character-card/CharacterCard.tsx",
  "src/components/loading/LoadingScreen.tsx",
  "src/components/loading/presets.ts",
  "src/components/support/SupportDialog.tsx",
  "src/components/wheel-picker/PickerSheet.tsx",
  "src/lib/profiles/option.ts",
  "src/lib/support/store.ts",
  "src/lib/support/types.ts",
  // B1 — 지도
  "src/app/[locale]/map/[share]/page.tsx",
  "src/app/[locale]/map/_components/AddPersonModal.tsx",
  "src/app/[locale]/map/_components/MapHeader.tsx",
  "src/app/[locale]/map/_components/MapShell.tsx",
  "src/app/[locale]/map/_components/PeopleList.tsx",
  "src/app/[locale]/map/_components/SelfCore.tsx",
  "src/app/[locale]/map/_data/relation-notes.ts",
  "src/app/[locale]/map/_data/roles.ts",
  "src/app/[locale]/map/_lib/to-map-people.ts",
  // B2 — 궁합·상담
  "src/app/[locale]/match/[id]/_components/AnalyzingMatch.tsx",
  "src/app/[locale]/match/[id]/_components/MatchBody.tsx",
  "src/app/[locale]/match/[id]/_components/MatchError.tsx",
  "src/app/[locale]/match/[id]/_components/MatchOutOfTickets.tsx",
  "src/app/[locale]/match/[id]/_components/MatchRateLimited.tsx",
  "src/app/[locale]/match/[id]/_lib/to-section-headings.ts",
  "src/app/[locale]/match/_components/MatchForm.tsx",
  "src/app/[locale]/match/_components/NewPersonForm.tsx",
  "src/app/[locale]/match/_components/NoSubjectFallback.tsx",
  "src/app/[locale]/match/_components/PastMatches.tsx",
  "src/app/[locale]/match/_components/PersonSelect.tsx",
  "src/app/[locale]/match/_components/RelationPicker.tsx",
  "src/app/[locale]/match/_lib/to-past-match.ts",
  "src/app/[locale]/match/page.tsx",
  "src/app/[locale]/consult/[id]/page.tsx",
  "src/app/[locale]/consult/_components/ChatRoom.tsx",
  "src/app/[locale]/consult/_components/Composer.tsx",
  "src/app/[locale]/consult/_components/ConsultBoard.tsx",
  "src/app/[locale]/consult/_components/SubjectSelect.tsx",
  "src/app/[locale]/consult/_components/TicketModal.tsx",
  "src/app/[locale]/consult/_components/TypingDots.tsx",
  "src/app/[locale]/consult/_lib/to-list-entry.ts",
  "src/app/[locale]/consult/page.tsx",
  // B3 — 홈·흐름·결제·로그인
  "src/app/[locale]/home/_components/DeleteProfileDialog.tsx",
  "src/app/[locale]/home/_components/EmptyState.tsx",
  "src/app/[locale]/home/_components/ExploreGrid.tsx",
  "src/app/[locale]/home/_components/HomeHeader.tsx",
  "src/app/[locale]/home/_components/HomeIdentity.tsx",
  "src/app/[locale]/home/page.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowBody.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowBodyV2.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowError.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowErrorV2.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowHero.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowHeroV2.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowOutOfTickets.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowRateLimited.tsx",
  "src/app/[locale]/flow/[id]/_components/FlowShell.tsx",
  "src/app/[locale]/flow/[id]/_components/MonthTimeline.tsx",
  "src/app/[locale]/flow/[id]/_components/MonthTimelineV2.tsx",
  "src/app/[locale]/flow/[id]/_lib/current-month.ts",
  "src/app/[locale]/flow/[id]/_lib/v2-sections.ts",
  "src/app/[locale]/flow/[id]/page.tsx",
  "src/app/[locale]/flow/_components/FlowConfirm.tsx",
  "src/app/[locale]/flow/_components/SituationSheet.tsx",
  "src/app/[locale]/flow/_lib/to-confirm.ts",
  "src/app/[locale]/flow/_lib/to-start-outcome.ts",
  "src/lib/flows/context.ts",
  "src/app/[locale]/checkout/_components/CheckoutView.tsx",
  "src/app/[locale]/checkout/_components/OrderSummary.tsx",
  "src/app/[locale]/checkout/_components/PackagePicker.tsx",
  "src/app/[locale]/checkout/_components/PayButton.tsx",
  "src/app/[locale]/checkout/_components/PaymentComplete.tsx",
  "src/app/[locale]/checkout/_components/PaymentMethodList.tsx",
  "src/app/[locale]/checkout/_components/StickyPayBar.tsx",
  "src/app/[locale]/checkout/_hooks/use-payment.ts",
  "src/app/[locale]/checkout/_lib/methods.ts",
  "src/app/[locale]/checkout/_lib/pricing.ts",
  "src/app/[locale]/login/_components/LoginNotice.tsx",
  "src/app/[locale]/login/_components/LoginShell.tsx",
  "src/app/[locale]/login/_components/SocialLoginButton.tsx",
  "src/app/[locale]/login/_components/providers.tsx",
  "src/app/[locale]/login/page.tsx",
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
 * 한글이 없다. `console.*` 와 `throw new Error(` 줄은 개발자용 텍스트라 같이 벗긴다 —
 * 사용자에게 나가는 오류는 handler 의 body.error 이고 그쪽은 C 가 오류 키로 바꾼다.
 */
function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1")
    .replace(/^.*\b(?:console\.\w+|throw new Error)\(.*$/gm, "");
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
