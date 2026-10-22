# P3 UI 카피 i18n — B2 궁합·상담 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 궁합(`/match`, `/match/[id]`)과 상담(`/consult`, `/consult/[id]`)의 모든 화면 문구를 `match`·`consult` 네임스페이스로 옮기고 ja·en·zh 를 채워, 잔존 검사의 "B2 — 궁합·상담" 묶음을 비운다.

**Architecture:** A 가 굳힌 네임스페이스 패턴(`ko.ts` 기준 타입, `ja/en/zh: typeof ko`, `index.ts` 의 `t(locale)`)을 둘 더 만든다. 관계 유형 라벨·고정 역할·섹션 제목·관계 종류·배지는 `relations` 어댑터를 읽고(값은 D1 이 채운다), 궁합 결과 히어로의 단계 한 줄(엔진 `synastryLabel` 의 "맞물리며 결이 닮은 쌍")은 어댑터가 없어 `match.hero` 에 **리터럴로 복사**하고 테스트로 엔진과 대조한다. 순수 `_lib/to-*.ts` 넷은 `locale` 을 첫 인자로 받고, 서버 컴포넌트는 `locale` prop, 클라이언트는 `useLocale()`.

**Tech Stack:** Next.js 16 app router, TypeScript, vitest(node, `renderToStaticMarkup`), 외부 i18n 라이브러리 없음.

**Spec:** `docs/superpowers/specs/2026-10-20-ui-copy-i18n-design.md` (§1 문체·용어표, §3 사전 구조, §4 읽는 방식, §5 공유 파일 규칙, §6 테스트). 브리프: `docs/superpowers/plans/2026-10-21-ui-copy-i18n-briefs.md` "모든 세션에 공통" + "B2".

## Global Constraints

- ko 사전 값은 **지금 화면의 문구 그대로**. JSX 가 줄바꿈을 공백 하나로 접는 자리("…이어서 만들어 드려요.")는 접힌 결과가 값이다.
- 예외 하나(스펙 §4 의 결정): 이미 본 궁합의 **해가 다른 날짜** "2025.08.18" 은 점 표기를 버리고 `formatDate(locale, …)`("2025년 8월 18일")로 간다. 라우트 안에 포맷 함수를 새로 두지 않는다. 같은 해 "8월 18일" 은 사전 함수.
- ja です・ます, en 과장 없는 2인칭, zh 간체·你. 길이 ko 의 1.3배 이하, 버튼·칩 1.0배 목표. 용어는 `common.terms` 와 같게(相性/Compatibility/合盘, チケット/ticket/使用券, お悩み相談/Consultation/咨询, 新暦·旧暦/Solar·Lunar/阳历·农历).
- 보간은 함수 값, 고정 개수는 튜플, 없는 줄은 `null`. 빈 문자열 금지. 키 깊이 셋까지.
- 전송·저장하는 역할 값은 `relation-types.ts` 의 한국어 그대로. 표시만 `roleLabels(locale, type)` 의 **자리(0·1)** 로.
- 손대지 않는다: `src/i18n/messages/common/*`, `format.ts`, `parity.ts`, `relations/ko.ts`·`index.ts`, 다른 라우트 폴더, `relation-types.ts`·`relation-copy.ts`·`synastry.ts`, API 핸들러·라우트(오류 문구는 C). 클라이언트의 `body.error ?? "…"` 폴백 문구만 사전으로.
- `next/link` 직접 import 금지(`@/i18n/Link`), `redirect`·`router.push` 는 `localePath`. `Intl` 금지.
- 주석·테스트명 한국어. 커밋 `feat(i18n): 한국어 한 줄` + `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.
- 환경: Bash 샌드박스가 복합 git 명령·변수 인자 sed 를 거부한다. 소스는 Write/Edit 도구로 쓴다(PowerShell 은 한글을 깨뜨린다).

## Review Focus

1. **`type: null` 인 옛 궁합 행**: 히어로의 관계 라벨은 "두 사람", 이미 본 궁합의 배지는 null, 섹션 제목은 `custom` 카피로 물러서야 한다 — 네 언어 모두 (Task 3 테스트).
2. **역할이 뒤집힌(`swapped`) 비대칭 유형**: `RelationPicker` 의 "{name}이 {역할}" 표시는 `value.subjectRole` 이 `roles[1]` 일 때 `roleLabels(locale,type)[1]` 을 보여야 한다 — 인덱스를 0 으로 박으면 ja 에서 부모·자녀가 바뀐다 (Task 4 테스트).
3. **`custom` 유형에 역할이 비어 있는 행**: 이미 본 궁합 배지는 "기타" 유형 라벨로 물러선다 (Task 3 테스트).
4. **날짜를 못 읽는 `createdAt`**: 이미 본 궁합의 날짜는 빈 문자열 — `formatDate` 에 NaN 을 넘기지 않는다 (Task 3 테스트).
5. **ja·en 화면에 한국어 단계 한 줄이 남는 것**: `toMatchHeroView("ja", …).label` 에 한글이 없어야 한다 — 엔진 `synastry.label` 을 그대로 흘리면 히어로 제목이 한국어로 남는다 (Task 3 테스트).

---

## 파일 구조

새로 만드는 것:

```
src/i18n/messages/match/{ko,ja,en,zh,index}.ts + match.test.ts
src/i18n/messages/consult/{ko,ja,en,zh,index}.ts + consult.test.ts
src/app/[locale]/match/_components/NoSubjectFallback.test.tsx
src/app/[locale]/match/[id]/_components/MatchRateLimited.test.tsx
```

고치는 것: `src/i18n/messages/no-hangul.test.ts`(NAMESPACES), `src/i18n/no-hangul-in-ui.test.ts`(PENDING 의 B2 24줄 삭제), 궁합 `page.tsx`·`_components/{MatchForm,NewPersonForm,NoSubjectFallback,PastMatches,PersonSelect,RelationPicker}.tsx`·`_lib/to-past-match.ts(+test)`, `[id]/page.tsx`·`[id]/_components/{AnalyzingMatch,MatchBody,MatchError,MatchOutOfTickets,MatchRateLimited}.tsx`·`[id]/_lib/{to-section-headings,to-match-view}.ts(+test)`, 상담 `page.tsx`·`[id]/page.tsx`·`_components/{ChatRoom,Composer,ConsultBoard,SubjectSelect,TicketModal,TypingDots}.tsx`·`_lib/to-list-entry.ts(+test)`.

`index.ts` 는 `landing/index.ts` 와 같은 모양: `messages: Record<Locale, typeof ko>`, `t(locale)`. 어댑터 함수는 없다.

---

### Task 1: `match` 사전

**Files:**
- Create: `src/i18n/messages/match/ko.ts`, `ja.ts`, `en.ts`, `zh.ts`, `index.ts`, `match.test.ts`
- Modify: `src/i18n/messages/no-hangul.test.ts` (NAMESPACES 에 `match` 추가)

**Interfaces:**
- Produces: `t(locale): MatchMessages` — 아래 ko 트리. 뒤 Task 가 키 이름을 그대로 쓴다.

ko 트리 (값은 화면 그대로):

```ts
import type { RelationBadge, RelationKind } from "@/lib/saju-core";
import type { DraftField } from "@/app/[locale]/match/_lib/to-counterpart";   // 타입만 — 런타임 import 아님

export const ko = {
  meta: { title: "궁합" },
  heading: "궁합 보기",
  toggle: { title: "새 궁합 보기", openHint: "나와 상대를 고르면 돼요", closedHint: "이용권 1장으로 새 궁합을 볼 수 있어요" },
  me: {
    title: "나는 누구인가요?", hint: "저장된 사람 중에서 골라주세요", placeholder: "내 사주를 골라주세요",
    add: "내 사주 추가하기", formTitle: "내 사주 추가", submit: "추가하기",
    saveLabel: "이 프로필 저장하기", saveHint: "저장하면 다음에도 골라서 바로 볼 수 있어요", fallbackName: "나",
  },
  other: {
    title: "상대는 누구인가요?", hint: "저장된 사람 중에서 고르거나 새로 입력해요", placeholder: "상대를 골라주세요",
    add: "새로 입력하기", formTitle: "상대 정보 입력", submit: "이 사람으로 보기",
    saveLabel: "이 사람 프로필 저장하기", saveHint: "저장하지 않으면 이번 궁합에만 사용해요", fallbackName: "상대",
  },
  cta: {
    submit: "궁합 보기", pending: "만드는 중...",
    pickBoth: "두 사람을 모두 골라주세요", ready: "이용권 1장으로 바로 볼 수 있어요", fillRoles: "관계에서 두 사람의 역할을 채워 주세요",
  },
  errors: {
    profileLimit: "저장할 수 있는 사람 20명을 다 채웠어요. '이 프로필 저장하기' 를 끄면 이번 궁합에는 쓸 수 있어요.",
    saveFailed: "저장하지 못했어요", createFailed: "궁합을 만들지 못했어요", offline: "연결이 끊겼어요. 다시 시도해 주세요",
  },
  form: {
    name: "이름",
    gender: { male: "남성", female: "여성" },
    birth: "생년월일",
    unit: { year: "년", month: "월", day: "일", hour: "시", minute: "분" },
    aria: { year: "생년", month: "생월", day: "생일", hour: "태어난 시", minute: "태어난 분" },
    time: "태어난 시간", dontKnow: "태어난 시간을 몰라요",
    country: "태어난 나라", countryHint: "시간대로 시(時)를 보정해요. 지역까지 고르려면 퍼널에서 입력해 주세요.",
    hints: {
      name: "이름을 적어 주세요",
      birth: "생년월일을 네 자리 연도까지 정확히 적어 주세요",
      time: "태어난 시각을 적어 주세요. 모르면 '태어난 시간을 몰라요' 를 눌러요",
    } as Record<DraftField, string>,
    saving: "저장하는 중...",
  },
  select: { unsaved: (birthLabel: string) => `${birthLabel} · 저장 안 함` },
  relation: {
    title: "두 사람은 어떤 관계인가요?", hint: "관계에 따라 더 맞춤 해석을 드려요",
    swap: (name: string, role: string) => `${name}이 ${role} · 바꾸기 ↔`,
    roleOf: (name: string) => `${name}은`,
    roleHint: (name: string) => `${name}의 역할을 적어 주세요`,
    example: { subject: "예: 멘토", counterpart: "예: 멘티" },
  },
  past: {
    title: "이미 본 궁합", count: (n: number) => `${n}건`, note: "한 번 본 궁합은 다시 열 때 이용권을 쓰지 않아요",
    pair: (a: string, b: string) => `${a} × ${b}`,
    customBadge: (a: string, b: string) => `${a}-${b}`,
    monthDay: (m: number, d: number) => `${m}월 ${d}일`,
  },
  noSubject: { title: "먼저 내 사주를 저장해 주세요", desc: "궁합은 내 사주와 상대의 사주를 함께 봐요.", cta: "내 사주 저장하기" },
  hero: {
    /** relation.type 이 null 인 옛 행 */
    pairLabel: "두 사람",
    customPair: (a: string, b: string) => `${a} - ${b}`,
    /** saju-core/synastry.ts 의 KIND_LABEL·BADGE_PREFIX 복사 — 어댑터가 없다. match.test 가 synastryLabel 과 대조. */
    kind: { 생아: "나를 채워 주는 쌍", 비아: "결이 닮은 쌍", 아생: "내가 내어 주는 쌍", 아극: "내가 이끄는 쌍", 극아: "나를 다잡는 쌍" } as Record<RelationKind, string>,
    badgePrefix: { 동일일주: "거울처럼", 육합: "맞물리며", 충: "부딪히며" } as Record<RelationBadge, string>,
    label: (prefix: string | null, kind: string) => (prefix === null ? kind : `${prefix} ${kind}`),
  },
  body: {
    pull: "끌리는 지점", friction: "부딪히는 지점",
    toMe: "나에게", toYou: "상대에게",
    changeInMe: "내가 받는 변화", changeInYou: "상대가 받는 변화", changeBetween: "둘 사이에 생기는 변화",
    onset: "갈등이 시작되면", escalation: "감정이 커지면", recovery: "다시 관계를 회복할 때", blindSpot: "놓치기 쉬운 부분",
  },
  analyzing: "남은 이야기를 마저 풀어보고 있어요",
  error: { title: "궁합을 만들지 못했어요", desc: "서술을 쓰는 중에 문제가 생겼어요. 새로고침해서 다시 시도해 주세요." },
  rateLimited: { title: "잠시 후에 다시 열어주세요", desc: "짧은 시간에 궁합을 너무 많이 만들었어요. 한 시간 뒤에 이 화면을 다시 열면 이어서 만들어 드려요." },
  outOfTickets: { title: "이용권이 부족해요", desc: "궁합을 볼 이용권이 없어요. 구매하면 이 화면으로 돌아와 바로 이어서 볼 수 있어요.", cta: "구매하고 이어서 보기" },
};
```

`취소` 버튼·`양력/음력/윤달` 은 `common.cancel`·`common.terms.calendar.*` 를 읽는다 — 사전에 다시 두지 않는다.

- [ ] **Step 1: 실패하는 테스트** `match.test.ts`

```ts
import { synastryLabel } from "@/lib/saju-core/synastry";
describe("match 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => expectParity(messages));
  it("히어로 단계 한 줄 — ko 는 엔진 synastryLabel 과 전 조합에서 같다", () => {
    const m = t("ko").hero;
    for (const kind of ["생아","비아","아생","아극","극아"] as const) {
      expect(m.label(null, m.kind[kind])).toBe(synastryLabel({ kind, badges: [], label: "" }));
      for (const badge of ["육합","충","동일일주"] as const)
        expect(m.label(m.badgePrefix[badge], m.kind[kind])).toBe(synastryLabel({ kind, badges: [badge], label: "" }));
    }
  });
  it("보간 함수", () => {
    expect(t("ko").relation.swap("김동진", "부모")).toBe("김동진이 부모 · 바꾸기 ↔");
    expect(t("ko").past.monthDay(8, 18)).toBe("8월 18일");
    expect(t("ko").select.unsaved("1990년 4월 5일 · 오전 7:20")).toBe("1990년 4월 5일 · 오전 7:20 · 저장 안 함");
    expect(t("en").past.pair("A", "B")).toBe("A × B");
  });
});
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/i18n/messages/match` → 모듈 없음으로 FAIL.
- [ ] **Step 3: `ko.ts`(위 트리)·`ja.ts`·`en.ts`·`zh.ts`·`index.ts` 작성.** ja 예: heading "相性を見る", cta.submit "相性を見る", hero.kind 생아 "私を満たしてくれる二人", badgePrefix 육합 "かみ合いながら", label 은 `${prefix}${kind}`(띄어쓰기 없음). en: hero.kind "a pair that fills me up"… label `${prefix} ${kind}` 로 "mirroring each other, a pair …" 보다 짧게 "Mirror-like · …" 식의 역할 번역 — 길이 1.3배 안에서 자연스럽게. zh 간체.
- [ ] **Step 4: 통과 확인** — 같은 명령 PASS. `no-hangul.test.ts` NAMESPACES 에 `match` 추가 후 `npx vitest run src/i18n/messages/no-hangul.test.ts` PASS.
- [ ] **Step 5: 커밋** `feat(i18n): match 사전 — 궁합 입력·결과 문구 네 언어`

---

### Task 2: `consult` 사전

**Files:**
- Create: `src/i18n/messages/consult/{ko,ja,en,zh,index}.ts`, `consult.test.ts`
- Modify: `src/i18n/messages/no-hangul.test.ts` (`consult` 추가)

**Interfaces:**
- Produces: `t(locale): ConsultMessages`:

```ts
export const ko = {
  meta: { title: "고민상담" },
  board: {
    eyebrow: "CONSULT", title: "고민상담", newButton: "새 상담",
    ticketLabel: "이용권", ticketCount: (n: number) => `${n}장`, perConsult: "상담 1건에 1장",
    prompt: "무슨 고민이 있으세요?", placeholder: "고민을 자유롭게 적어보세요", aria: "고민 입력",
    start: "이용권 1장으로 시작하기", calling: "상담사를 부르고 있어요…",
    startFailed: "상담을 시작하지 못했어요", offline: "연결이 끊겼어요. 다시 시도해 주세요",
  },
  empty: { title: "아직 받은 상담이 없어요", desc: "지금 고민하는 걸 그대로 적어보세요. 사주를 근거로 답을 정리해 드립니다.", cta: "상담 시작하기" },
  subject: { label: "상담에 쓰는 사주" },
  ticketModal: {
    title: "이용권이 필요해요",
    desc: (turns: number) => `상담 1건을 시작하려면 이용권 1장이 필요합니다. 한 번 열면 그 상담에서 ${turns}번까지 이야기할 수 있어요.`,
    balance: "보유 이용권", count: (n: number) => `${n}장`, buy: "이용권 구매하기", later: "다음에 할게요",
  },
  list: { untitled: "아직 시작하지 않은 상담", done: "완료", progress: (used: number, limit: number) => `${used}/${limit}` },
  date: { today: "오늘", yesterday: "어제", monthDay: (m: number, d: number) => `${m}월 ${d}일` },
  room: {
    newTitle: "새 상담", backAria: "상담 목록으로", closedBadge: "상담 마무리", closedNote: "상담이 마무리됐어요.",
    startNew: "새 상담 시작하기", remaining: (n: number) => `${n}회 남음`,
    replyFailed: "답변을 받지 못했어요", offline: "연결이 끊겼어요. 다시 시도해 주세요", typing: "상담사가 답을 쓰고 있어요",
  },
  composer: { placeholder: "고민을 자유롭게 적어보세요", aria: "질문 입력", send: "보내기" },
};
```

`취소` 는 `common.cancel`. `board.eyebrow` 는 네 언어 모두 "CONSULT".

- [ ] **Step 1: 실패하는 테스트** `consult.test.ts`: `expectParity(messages)`; `t("ko").ticketModal.desc(10)` 가 "상담 1건을 시작하려면 이용권 1장이 필요합니다. 한 번 열면 그 상담에서 10번까지 이야기할 수 있어요."; `t("ko").list.progress(3,10)` → "3/10"; `t("en").date.monthDay(8,12)` → "Aug 12"; `t("ko").room.remaining(9)` → "9회 남음".
- [ ] **Step 2: 실패 확인** — `npx vitest run src/i18n/messages/consult` FAIL.
- [ ] **Step 3: 네 사전 + index 작성.** en `date.monthDay` 는 support/en.ts 와 같은 "Aug 12" 꼴.
- [ ] **Step 4: 통과 확인**, NAMESPACES 에 `consult` 추가 후 no-hangul PASS.
- [ ] **Step 5: 커밋** `feat(i18n): consult 사전 — 상담 목록·대화방 문구 네 언어`

---

### Task 3: 궁합 순수 모듈 셋에 `locale`

**Files:**
- Modify: `src/app/[locale]/match/[id]/_lib/to-section-headings.ts`(+`.test.ts`), `to-match-view.ts`(+`.test.ts`), `src/app/[locale]/match/_lib/to-past-match.ts`(+`.test.ts`)

**Interfaces:**
- Consumes: `relations` 의 `relationLabel, roleLabels, sectionCopy, fixedSectionCopy, relationKindLabel, relationBadgeLabel`; `match` 의 `t`; `formatDate`.
- Produces:
  - `matchSectionHeadings(locale: Locale, relation: RelationInput): Record<ScreenSectionKey, SectionHeadingView>` — FIXED 상수 삭제. 고정 다섯은 `{ no: FIXED_NO[key], ...fixedSectionCopy(locale, key) }`, 유형별 다섯은 `sectionCopy(locale, relation.type ?? "custom", key)`. `FIXED_NO = { verdict:"01", chemistry:"02", eachSide:"04", change:"05", triggers:"08" }`. `SectionHeadingView.title` 은 `string | null` 그대로.
  - `toMatchHeroView(locale: Locale, args): MatchHeroView` — `relationLabel` 은 `type===null → t(locale).hero.pairLabel`, `custom` 에 두 역할이 있으면 `hero.customPair(a,b)`, 아니면 `relations.relationLabel(locale, type)`. `label` 은 `hero.label(badge ? hero.badgePrefix[badge] : null, hero.kind[kind])`(`synastry.relation.badges[0]`). 배지는 `relationKindLabel`·`relationBadgeLabel`. `RELATION_LABELS`·`BADGE_LABELS`·`relation-types` import 제거.
  - `toPastMatchView(locale: Locale, row: MatchListRow, now = new Date()): PastMatchView` — `pair` 는 `past.pair`, custom 배지는 `past.customBadge`, 유형 라벨은 `relations.relationLabel`, 같은 해 `past.monthDay(m,d)`, 다른 해 `formatDate(locale,{y,m,d})`, NaN 은 "".

- [ ] **Step 1: 테스트 갱신(먼저 실패)**
  - `to-section-headings.test.ts`: 모든 호출에 `"ko"` 추가. `verdict.category` 는 `fixedSectionCopy("ko","verdict").category`. 새 it: `matchSectionHeadings("ja", rel("lover")).chemistry.title` 이 `fixedSectionCopy("ja","chemistry").title` 과 같다.
  - `to-match-view.test.ts`: `toMatchHeroView("ko", args)`; `view.label` 은 `args.synastry.label` 그대로(ko 복사 검증); 새 it: `toMatchHeroView("ja", args).label` 에 `\p{Script=Hangul}` 없음(D1 전엔 relations 스텁이라 배지는 ko 일 수 있으니 label 만 본다); `type:null` 이면 `relationLabel` 이 `t("ko").hero.pairLabel`; custom+역할 → "멘토 - 멘티".
  - `to-past-match.test.ts`: `toPastMatchView("ko", row(), NOW)`; 다른 해 기대값 `"2025년 8월 18일"`; 나머지 기대값 유지("8월 18일", "멘토-멘티", "기타", null, "").
- [ ] **Step 2: 실패 확인** — `npx vitest run "src/app/[locale]/match"` 세 파일 FAIL(타입/값).
- [ ] **Step 3: 세 모듈 구현** (위 시그니처).
- [ ] **Step 4: 통과 확인** — 같은 명령 PASS.
- [ ] **Step 5: 커밋** `feat(i18n): 궁합 섹션 제목·히어로·지난 궁합 뷰가 locale 을 받아 relations·match 사전을 읽는다`

---

### Task 4: 궁합 입력 화면

**Files:**
- Modify: `src/app/[locale]/match/page.tsx`, `_components/{MatchForm,NewPersonForm,PersonSelect,RelationPicker,NoSubjectFallback,PastMatches}.tsx`
- Create: `_components/NoSubjectFallback.test.tsx`
- Modify: `src/i18n/no-hangul-in-ui.test.ts` — PENDING 에서 위 7개 파일 + `match/_lib/to-past-match.ts` 줄 삭제

**Interfaces:**
- `page.tsx`: `export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata>` — `isLocale` 아니면 `notFound()`, `title: \`${t(locale).meta.title} · ${common(locale).serviceName}\``. 본문의 `getLocale()` 은 그대로. `toPastMatchView(locale, m)`. `<NoSubjectFallback locale={locale} />`, `<PastMatches locale={locale} items={past} />`.
- `NoSubjectFallback({ locale }: { locale: Locale })`, `PastMatches({ locale, items })` — 서버 컴포넌트, 사전 직접 읽음.
- `PersonSelect`: `useLocale()` 추가, `subLabel` 이 `t(locale).select.unsaved(birthLabel)`.
- `RelationPicker`: `useLocale()` 추가. 칩 라벨 `relationLabel(locale, id)`. 스왑 버튼의 역할 표시: `const idx = RELATION_TYPES[type].roles.indexOf(value.subjectRole)` → `roleLabels(locale, type)![idx]`(idx 가 -1 이면 ko 값 그대로). `relation.swap(subjectName, shownRole)`, `roleOf(name)`, `roleHint(name)`, `example.*`.
- `NewPersonForm`: `HINT_TEXT` 상수 삭제 → `t(locale).form.hints[field]`. 성별 `form.gender.*`, 달력 `common.terms.calendar.solar/lunar`, 윤달 `common.terms.calendar.leapMonth`(label 과 Toggle aria 둘 다), 단위·aria·placeholder·취소(`common.cancel`)·`form.saving`.
- `MatchForm`: 모든 문자열 → `t(locale)`; `ctaHint` 세 갈래 → `cta.*`; 409 → `errors.profileLimit`; `body.error ?? m.errors.saveFailed` 등; `RelationPicker` 의 `subjectName={subject?.name || m.me.fallbackName}`.

- [ ] **Step 1: 실패하는 테스트** `NoSubjectFallback.test.tsx`:

```tsx
test("ko 문구와 퍼널 링크", () => {
  const html = renderToStaticMarkup(<NoSubjectFallback locale="ko" />);
  expect(html).toContain(t("ko").noSubject.title);
  expect(html).toContain('href="/ko/funnel?step=name"');
});
test("ja 로 그리면 한국어 제목이 없다", () => {
  const html = renderToStaticMarkup(<NoSubjectFallback locale="ja" />);
  expect(html).toContain(t("ja").noSubject.cta);
  expect(html).not.toContain(t("ko").noSubject.title);
});
```

- [ ] **Step 2: 실패 확인** — `npx vitest run "src/app/[locale]/match/_components"` FAIL(locale prop 없음).
- [ ] **Step 3: 일곱 파일 수정** (위 인터페이스).
- [ ] **Step 4: 통과 확인** — 위 명령 PASS; PENDING 줄 삭제 후 `npx vitest run src/i18n/no-hangul-in-ui.test.ts` PASS(남은 한글 없음 + 목록 stale 없음). `npx tsc --noEmit` 통과.
- [ ] **Step 5: 커밋** `feat(i18n): 궁합 입력 화면을 match 사전으로 — 폼·관계 선택·지난 궁합·메타데이터`

---

### Task 5: 궁합 결과 화면

**Files:**
- Modify: `src/app/[locale]/match/[id]/page.tsx`, `[id]/_components/{MatchBody,MatchError,MatchRateLimited,MatchOutOfTickets,AnalyzingMatch}.tsx`
- Create: `[id]/_components/MatchRateLimited.test.tsx`
- Modify: `no-hangul-in-ui.test.ts` — PENDING 에서 위 5개 + `[id]/_lib/to-section-headings.ts` 줄 삭제

**Interfaces:**
- 다섯 컴포넌트 모두 `locale: Locale` prop 추가(서버 컴포넌트, `t(locale)` 직접). `MatchBody({ locale, interpretation, relation })` 은 `matchSectionHeadings(locale, relation)` 과 `body.*` 라벨. `MatchOutOfTickets({ locale, matchId })`.
- `page.tsx`: `toMatchHeroView(locale, {...})`; `MatchSections` 에 `locale` 전달; 모든 `<MatchError />`·`<MatchRateLimited />`·`<MatchOutOfTickets />`·`<AnalyzingRestOfMatch />`·`<MatchBody />` 에 `locale`.

- [ ] **Step 1: 실패하는 테스트** `MatchRateLimited.test.tsx`: `renderToStaticMarkup(<MatchRateLimited locale="en" />)` 에 `t("en").rateLimited.title` 이 있고 `t("ko").rateLimited.title` 이 없다; `role="alert"` 유지.
- [ ] **Step 2: 실패 확인** FAIL.
- [ ] **Step 3: 여섯 파일 수정.**
- [ ] **Step 4: 통과 확인** + PENDING 줄 삭제 후 잔존 검사 PASS, `tsc --noEmit` 통과.
- [ ] **Step 5: 커밋** `feat(i18n): 궁합 결과 화면을 match 사전으로 — 본문 라벨·오류·한도·이용권 부족`

---

### Task 6: 상담 순수 모듈

**Files:**
- Modify: `src/app/[locale]/consult/_lib/to-list-entry.ts`, `to-list-entry.test.ts`

**Interfaces:**
- Produces: `dayLabel(locale: Locale, then: Date, now: Date): string` — `date.today/yesterday/monthDay(m,d)`. `toListEntry(locale: Locale, row, now): ConsultationEntry` — `list.untitled`, `list.done`, `list.progress(used, limit)`.

- [ ] **Step 1: 테스트 갱신** — 모든 호출에 `"ko"`; 기대값은 `t("ko").list.untitled` 등 사전 참조로(검사 의미 유지). 새 it: `toListEntry("ja", row({ status:"closed" }), now).progress` 가 `t("ja").list.done`; `dayLabel("en", 8/12, now)` → "Aug 12".
- [ ] **Step 2: 실패 확인** — `npx vitest run "src/app/[locale]/consult"` FAIL.
- [ ] **Step 3: 구현.**
- [ ] **Step 4: 통과 확인.**
- [ ] **Step 5: 커밋** `feat(i18n): 상담 목록 줄·날짜 칩이 locale 을 받는다`

---

### Task 7: 상담 화면

**Files:**
- Modify: `src/app/[locale]/consult/page.tsx`, `[id]/page.tsx`, `_components/{ConsultBoard,SubjectSelect,TicketModal,ChatRoom,Composer,TypingDots}.tsx`
- Modify: `no-hangul-in-ui.test.ts` — PENDING 에서 상담 9줄 삭제

**Interfaces:**
- 두 페이지: `generateMetadata` (Task 4 와 같은 모양, `consult` 의 `meta.title`). `[id]` 의 params 는 `Promise<{ locale: string; id: string }>`. `toListEntry(locale, r, now)`, `dayLabel(locale, …)`, `title={consultation.title ?? t(locale).room.newTitle}`.
- `ConsultBoard`(이미 `useLocale`)·`SubjectSelect`(이미) → `t(locale)`. `TicketModal`·`ChatRoom`·`Composer` 에 `useLocale()` 추가. `TypingDots({ label }: { label: string })` — ChatRoom 이 `room.typing` 을 넘긴다(사전 import 없음).
- `ChatRoom`: `typeof json.error === "string" ? json.error : m.room.replyFailed` — 폴백만 사전. `ConsultBoard` 도 `board.startFailed` 폴백만.

- [ ] **Step 1: 실패 확인 수단** — 컴포넌트 테스트는 두지 않는다(클라이언트는 테스트에서 ko 만 그려진다). PENDING 9줄을 먼저 지우고 `npx vitest run src/i18n/no-hangul-in-ui.test.ts` 가 상담 파일로 FAIL 하는 것을 본다.
- [ ] **Step 2: 여덟 파일 수정.**
- [ ] **Step 3: 통과 확인** — 잔존 검사 PASS, `tsc --noEmit`.
- [ ] **Step 4: 커밋** `feat(i18n): 상담 화면을 consult 사전으로 — 목록·대화방·이용권 모달·메타데이터`

---

### Task 8: 전체 검증과 화면 확인

- [ ] **Step 1:** `npm run lint`(기존 경고 1 외 없음)·`npm run typecheck`·`npm run test` 통과. `no-hangul-in-ui.test.ts` 의 PENDING 에 B2 줄이 하나도 없다.
- [ ] **Step 2:** `preview_start saju-dev`(3021) 로 `/ja/match`, `/en/consult`, `/zh/match` 를 연다(로그인 리다이렉트면 로그인 화면까지의 메타데이터와, 로그인 뒤 화면). 스크린샷. 칸을 깨는 번역은 줄인다.
- [ ] **Step 3:** 회신에 브랜치 `claude/relaxed-shtern-48955f`, "common 후보" 목록(오늘/어제/M월 D일 · 년/월/일/시/분 · 남성/여성 · 연결이 끊겼어요 · `n장` · 저장하는 중 · `A × B`), 그리고 `match.hero.kind/badgePrefix` 를 통합 때 `relations` 로 옮길 후보라는 점을 적는다.
