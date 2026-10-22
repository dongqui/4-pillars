# P3 B1 — 지도 UI 카피 i18n 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/map` 라우트의 모든 한국어 문구를 `map` 네임스페이스 사전(ko·ja·en·zh)으로 옮기고, 잔존 검사 `PENDING` 의 "B1 — 지도" 아홉 줄을 지워 통과시킨다.

**Architecture:** 라우트 데이터 모듈(`_data/roles.ts`·`_data/relation-notes.ts`)의 문구를 `src/i18n/messages/map/` 로 옮기고, 화면이 쓰는 어댑터(`displayTitle`·`regionName`·`relationNote`)는 `map/index.ts` 가 내보낸다. `_lib/to-map-people.ts` 는 `locale` 첫 인자로 `characterView` 를 거쳐 장면명을 만들고, 한글 키(`생아`·`육합`)로 된 매핑 대신 saju-core 의 오행·지지 헬퍼로 구역을 정한다(테스트가 엔진 `getRelation` 과 대조한다). 컴포넌트는 `useLocale()`, 페이지는 `params.locale`, 3D 캔버스 안(`PersonMarker`·`RegionLabels`·`SelfCore`)은 `World` 가 `locale` prop 으로 내려 준다.

**Tech Stack:** Next.js 16 app router, React 19, vitest(node), `src/i18n` (P1·A 단계 인프라).

**Spec:** `docs/superpowers/specs/2026-10-20-ui-copy-i18n-design.md` §1·§3·§4·§6, 브리프 `docs/superpowers/plans/2026-10-21-ui-copy-i18n-briefs.md` "모든 세션에 공통"·"B1 — 지도".

## Global Constraints

- 네임스페이스 모양: `src/i18n/messages/map/{ko,ja,en,zh,index}.ts` + `map.test.ts`(`expectParity`). `ko.ts` 는 `as const` 없이, 다른 언어는 `export const ja: typeof ko = {…}`.
- 보간은 함수 값, 고정 개수는 튜플, 빈 문자열 금지, `null` 은 "이 언어에 없는 줄" 뿐.
- ko 값은 지금 화면 그대로 — 한 글자도 다듬지 않는다.
- ja です・ます, en 과장 없는 2인칭(느낌표 없음), zh 간체·你. 길이 ko 의 1.3배 이하, 배지·버튼은 1.0배 목표.
- 용어는 `common.terms` 와 같게: 관계 지도 = ja 関係マップ · en relationship map · zh 关系图. 六合/沖 는 ko·ja 한자 그대로, zh 는 六合·冲.
- 관계 메모 원칙(판단하지 않는다, 六合/沖 같은 무게, 별명 심상이 단락에 등장)은 네 언어 모두.
- 손대지 않는다: `src/i18n/messages/common/*`, `src/i18n/format.ts`, `parity.ts`, 스텁의 `ko.ts`(saju·characters·relations), 다른 라우트 폴더, `src/lib/saju-core/**`.
- `next/link` 직접 import 금지(`@/i18n/Link`), `redirect`·`router.push` 는 `localePath`.
- 커밋 메시지: `feat(i18n): 한국어 한 줄` + `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`. 머지하지 않는다.
- 환경: Bash 샌드박스가 복합 git 명령을 거부한다(단순 명령·경로 리터럴). PowerShell 로 소스를 쓰지 않는다(한글이 깨진다).

## Review Focus

1. **52px 배지에 en 별명이 넘친다** — "Playground" 같은 긴 영어는 이웃 배지와 겹친다. 기대: 9px 글꼴에서 7자 이내. → Task 1 의 길이 테스트가 언어별 상한(ko·ja·zh 3자, en 7자)을 잠근다.
2. **ja·zh 메모가 ko 처럼 문장 사이에 공백을 넣는다** — 기대: ja·zh 는 붙여 쓴다. → Task 1 `notes.join` 이 언어별 함수이고, 테스트가 ja 에 공백이 없음을 본다.
3. **영어 다리 문장이 문장 첫머리의 대문자(`Water`) 때문에 오행 자연어 검사에 걸린다** — 기대: 대소문자 무관하게 두 오행이 들어 있다. → Task 1 테스트가 소문자로 비교한다.
4. **구역 판정을 saju-core 헬퍼로 다시 쓰면서 엔진 `getRelation` 과 어긋난다** — 기대: 60갑자 전부에서 같은 구역·소구역. → Task 3 테스트가 60일을 돌며 `getRelation` 의 kind·badge 와 대조한다.
5. **`/en/map/[share]` 제목이 "김동진님의 관계 지도" 로 남는다** — 기대: 그 언어의 제목. → Task 4 가 `generateMetadata` 를 `params.locale` 로 돌리고 Task 1 테스트가 `meta.titleOf` 를 네 언어에서 본다.

---

### Task 1: `map` 사전 — 네 언어 + 어댑터 + 테스트

**Files:**
- Create: `src/i18n/messages/map/ko.ts`, `ja.ts`, `en.ts`, `zh.ts`, `index.ts`, `map.test.ts`
- Modify: `src/i18n/messages/no-hangul.test.ts` (`NAMESPACES` 에 `map` 추가)

**Interfaces:**
- Consumes: `RelationRole`·`Feature` 타입(`src/app/[locale]/map/_data/roles.ts`, type-only import), `Element`(`@/lib/saju-core`), `Locale`.
- Produces (`src/i18n/messages/map/index.ts`):
  - `messages: Record<Locale, MapMessages>`, `t(locale): MapMessages`
  - `displayTitle(locale: Locale, role: RelationRole, feature: Feature): string` — `roles.titles[role][feature]`
  - `regionName(locale: Locale, role: RelationRole): string` — `roles.titles[role].none`
  - `relationNote(locale: Locale, myElement: Element, role: RelationRole, feature: Feature): string` — `notes.join(notes.bridge[myElement][role], notes.nickname[role][feature])`

`ko.ts` 의 키 모양(값은 현재 화면 문자열 그대로 — `roles.ts`·`relation-notes.ts`·다섯 컴포넌트·`[share]/page.tsx` 에서 베낀다):

```ts
export const ko = {
  meta: {
    title: "관계 지도",
    titleOf: (name: string) => `${name}님의 관계 지도`,
    description: (count: number) => `${count}명이 있는 관계 지도예요.`,
  },
  roles: {
    labels: { fill: "나를 채워주는 사람", … } as Record<RelationRole, string>,            // ROLE_LABELS
    features: { yukhap: "六合", chung: "沖" } as Record<Exclude<Feature, "none">, string>, // FEATURE_LABELS
    titles: { fill: { none: "배터리", yukhap: "비타민", chung: "쓴약" }, … }
      as Record<RelationRole, Record<Feature, string>>,                                 // DISPLAY_TITLES
  },
  notes: {
    natureWords: { 목: "나무", … } as Record<Element, string>,                           // NATURE_WORDS
    bridge: { 목: { fill: "물이 뿌리에…", … }, … } as Record<Element, Record<RelationRole, string>>, // ELEMENT_BRIDGE 25
    nickname: { fill: { none: "…", yukhap: "…", chung: "…" }, … }
      as Record<RelationRole, Record<Feature, string>>,                                 // NICKNAME_NOTE 15
    join: (bridge: string, nickname: string) => `${bridge} ${nickname}`,                 // ja·zh 는 공백 없이
  },
  header: { share: "공유하기", copied: "링크를 복사했어요", copyFailed: "링크를 복사하지 못했어요" },
  shell: {
    loading: "관계 지도를 여는 중",
    deleteOffline: "연결이 끊겼어요. 잠시 뒤 다시 시도해 주세요",
    deleteGone: "이미 지워진 사람이에요",
    deleteForbidden: "지도 주인만 지울 수 있어요",
    deleteFailed: "지우지 못했어요. 잠시 뒤 다시 시도해 주세요",
  },
  list: {
    /** "전체 <strong>5</strong>명" — 강조되는 인원수 앞·뒤 조각. */
    total: (n: number): readonly [string, string] => ["전체 ", "명"],
    addSelf: "나도 추가",
    sameDayPillar: "일주가 통째로 같아요.",
    remove: "지우기",
    removeLabel: (name: string) => `${name} 지우기`,
  },
  self: "나",
  add: {
    title: "지도에 추가하기",             // h2 와 dialog aria-label 둘 다
    desc: "이름과 생년월일만 있으면 돼요.",
    name: "이름",
    namePlaceholder: "예: 백상현",
    birth: "생년월일",
    units: { year: "년", month: "월", day: "일" },
    fieldLabels: { year: "생년", month: "생월", day: "생일" },
    birthInvalid: "날짜를 다시 확인해 주세요",
    timeHint: "시간은 몰라도 괜찮아요.",
    submit: "지도에 올리기",
    submitFor: (name: string) => `${name} 님을 지도에 올리기`,
    sending: "올리는 중",
    later: "다음에 할게요",
    fallbackError: "잠시 후 다시 시도해 주세요",
    networkError: "네트워크가 불안정해요. 다시 시도해 주세요",
  },
};
```

사전에 **넣지 않는** 것(common 에서 읽는다): 모달 상단 "관계 지도"·공유 시트 제목 → `common.terms.map`, "양력"·"음력"·"윤달" → `common.terms.calendar.{solar,lunar,leapMonth}`.

번역 결정(배지 별명은 ko·ja·zh 3자 이내, en 7자 이내, 공백 없음):

| 칸 | ko | ja | en | zh |
|---|---|---|---|---|
| fill none/yukhap/chung | 배터리·비타민·쓴약 | 電池·滋養·良薬 | Battery·Vitamin·Tonic | 电池·维生素·良药 |
| beside | 동지·단짝·라이벌 | 同志·相棒·好敵手 | Ally·Bestie·Rival | 同伴·挚友·对手 |
| express | 놀이터·뮤즈·버튼 | 遊び場·閃き·ボタン | Stage·Muse·Button | 游乐场·缪斯·按钮 |
| move | 알람·찰떡·부싯돌 | 合図·阿吽·火打石 | Alarm·Tandem·Flint | 闹钟·默契·火石 |
| refine | 울타리·신호등·회초리 | 垣根·信号·叱咤 | Fence·Signal·Chisel | 围栏·红绿灯·戒尺 |

오행 자연어(`natureWords`): ja 木·火·土·鉄·水, en tree·fire·soil·metal·water, zh 树·火·土·铁·水. 다리 문장 25개와 별명 단락 15개는 이 낱말을 문장 안에 직접 쓴다(테스트가 잠근다).

- [ ] **Step 1: 테스트를 쓴다** — `src/i18n/messages/map/map.test.ts`

```ts
import { describe, it, expect } from "vitest";
import { ELEMENTS, controlledBy, elementControls, elementGenerates, generatedBy, type Element } from "@/lib/saju-core";
import { LOCALES } from "@/i18n/locales";
import { ROLE_ORDER, type Feature, type RelationRole } from "@/app/[locale]/map/_data/roles";
import { expectParity } from "../parity";
import { displayTitle, messages, regionName, relationNote, t } from "./index";

const FEATURES: Feature[] = ["none", "yukhap", "chung"];
/** 52px 배지. CJK 는 3자, 라틴은 7자가 한계다(9px 글꼴 + 인원수). */
const TITLE_MAX = { ko: 3, ja: 3, zh: 3, en: 7 } as const;

function otherElement(my: Element, role: RelationRole): Element { /* relation-notes.test.ts 의 것 그대로 */ }

describe("map 사전", () => {
  it("네 언어의 키가 같고 빈 값이 없다", () => { expectParity(messages); });
  it("메타 제목은 사전 함수", () => {
    expect(t("ko").meta.titleOf("김동진")).toBe("김동진님의 관계 지도");
    expect(t("ko").meta.description(3)).toBe("3명이 있는 관계 지도예요.");
    expect(t("en").meta.titleOf("Kim")).toContain("Kim");
  });
  it("인원수 조각은 앞·뒤 두 조각", () => { expect(t("ko").list.total(5)).toEqual(["전체 ", "명"]); });
  it("어댑터 — ko 는 지금 화면 값", () => {
    expect(displayTitle("ko", "fill", "chung")).toBe("쓴약");
    expect(regionName("ko", "beside")).toBe("동지");
  });
});

describe("별명 15칸 — 네 언어", () => {
  for (const l of LOCALES) {
    const titles = messages[l].roles.titles;
    it(`${l}: 15개가 서로 다르다`, …new Set(size) === 15);
    it(`${l}: ${TITLE_MAX[l]}자 이내, 공백 없음`, … `[...title].length <= TITLE_MAX[l]`, not.toMatch(/\s/));
    it(`${l}: 六合 과 沖 의 길이 총합이 3 이상 기울지 않는다`, … Math.abs(sum(yukhap) - sum(chung)) <= 3);
  }
});

describe("다리 문장 25칸 — 네 언어", () => {
  for (const l of LOCALES) {
    it(`${l}: 각 칸이 내 오행과 상대 오행을 자연어로 부른다`, () => {
      const { bridge, natureWords } = messages[l].notes;
      for (const el of ELEMENTS) for (const role of ROLE_ORDER) {
        const s = bridge[el][role].toLowerCase();
        expect(s, `${l} ${el}/${role}`).toContain(natureWords[el].toLowerCase());
        expect(s, `${l} ${el}/${role}`).toContain(natureWords[otherElement(el, role)].toLowerCase());
      }
    });
  }
});

describe("별명 단락 15칸 — 네 언어", () => {
  for (const l of LOCALES) {
    it(`${l}: 六合 과 沖 — 각 구역에서 짧은 쪽이 긴 쪽의 70% 이상`, …);
    it(`${l}: 15개가 서로 다르다`, …);
  }
});

describe("relationNote", () => {
  it("ko 는 다리 문장과 별명 단락을 공백 하나로 잇는다", () => {
    const m = messages.ko.notes;
    expect(relationNote("ko", "목", "fill", "chung")).toBe(`${m.bridge.목.fill} ${m.nickname.fill.chung}`);
  });
  it("ja·zh 는 공백 없이 잇는다", () => {
    for (const l of ["ja", "zh"] as const) {
      const m = messages[l].notes;
      expect(relationNote(l, "목", "fill", "chung")).toBe(`${m.bridge.목.fill}${m.nickname.fill.chung}`);
    }
  });
});
```

- [ ] **Step 2: 실패를 확인한다**

Run: `npx vitest run src/i18n/messages/map/map.test.ts`
Expected: FAIL — `./index` 모듈 없음.

- [ ] **Step 3: `ko.ts` 를 쓴다** — 위 키 모양. 값은 `roles.ts`·`relation-notes.ts`·`AddPersonModal`·`MapHeader`·`MapShell`·`PeopleList`·`SelfCore`·`[share]/page.tsx` 의 문자열을 그대로 옮긴다. 파일 머리에 `relation-notes.ts` 의 두 층 설계·카피 원칙 주석과 `roles.ts` 의 DISPLAY_TITLES·FEATURE_LABELS 주석을 옮겨 둔다.

- [ ] **Step 4: `index.ts` 를 쓴다** — `landing/index.ts` 모양 + 위 세 어댑터.

- [ ] **Step 5: `ja.ts`·`en.ts`·`zh.ts` 를 쓴다** — `export const ja: typeof ko = {…}`. 위 번역표와 Global Constraints 의 문체. `notes.join` 은 ja·zh 에서 `${bridge}${nickname}`, en 에서 `${bridge} ${nickname}`.

- [ ] **Step 6: 통과를 확인한다**

Run: `npx vitest run src/i18n/messages/map/map.test.ts`
Expected: PASS. 길이·70%·자연어 검사가 지면 번역을 줄이거나 낱말을 넣어 맞춘다(레이아웃을 늘리지 않는다).

- [ ] **Step 7: `no-hangul.test.ts` 의 `NAMESPACES` 에 `map` 을 추가하고 돌린다**

Run: `npx vitest run src/i18n/messages/no-hangul.test.ts`
Expected: PASS (`map.ja`·`map.en`·`map.zh` 셋이 늘어난다).

- [ ] **Step 8: 커밋**

```bash
git add src/i18n/messages/map src/i18n/messages/no-hangul.test.ts docs/superpowers/plans/2026-10-22-ui-copy-i18n-b1-map.md
git commit -m "feat(i18n): 지도 사전 — 별명 15칸·관계 메모 40문장·화면 문구를 네 언어로

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 2: `_data/roles.ts`·`_data/relation-notes.ts` 를 사전으로 비운다

**Files:**
- Modify: `src/app/[locale]/map/_data/roles.ts` — `ROLE_LABELS`·`FEATURE_LABELS`·`DISPLAY_TITLES`·`ROLE_REGION_NAME` 삭제. 남는 것은 `RelationRole`·`Feature`·`ROLE_ORDER`.
- Delete: `src/app/[locale]/map/_data/relation-notes.ts`, `relation-notes.test.ts`, `roles.test.ts` (검사는 Task 1 의 `map.test.ts` 가 네 언어로 이어받았다).
- Modify: `src/app/[locale]/map/_components/PeopleList.tsx`, `PersonMarker.tsx`, `RegionLabels.tsx` — 삭제된 상수 대신 Task 1 어댑터(이 Task 에서는 import 만 바꿔 컴파일되게 한다. 문구 교체는 Task 5).

**Interfaces:**
- Consumes: `displayTitle`, `regionName`, `relationNote` (Task 1).
- Produces: `roles.ts` 는 타입과 `ROLE_ORDER` 만. `PersonMarker`·`RegionLabels`·`PeopleList` 는 `locale: Locale` prop 을 받는다(Task 5 가 `World`·`MapShell` 에서 내려 준다).

- [ ] **Step 1: 상수를 지우고 세 컴포넌트의 import 를 어댑터로 바꾼다** — `PersonMarker`·`RegionLabels` 는 `locale: Locale` prop 추가, `DISPLAY_TITLES[r][f]` → `displayTitle(locale, r, f)`. `PeopleList` 는 `useLocale()` 로 `locale` 을 얻어 `regionName(locale, role)`·`displayTitle(…)`·`relationNote(locale, centerElement, role, feature)` 를 부르고 `PersonRow` 에 `locale` 을 내린다. `World.tsx` 는 `locale: Locale` prop 을 받아 `RegionLabels`·`PersonMarker` 에 넘긴다. `MapShell` 은 `useLocale()` 로 `World` 에 넘긴다.

- [ ] **Step 2: 타입·테스트를 돌린다**

Run: `npm run typecheck` 그리고 `npx vitest run src/app/[locale]/map src/i18n/messages/map`
Expected: 둘 다 PASS. `radial.test.ts` 등 남은 지도 테스트가 `roles.ts` 의 `ROLE_ORDER` 만 쓰는지 확인된다.

- [ ] **Step 3: 커밋**

```bash
git add -A src/app/[locale]/map/_data src/app/[locale]/map/_components
git commit -m "feat(i18n): 지도 별명·관계 메모 상수를 map 사전 어댑터로

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 3: `_lib/to-map-people.ts` — `locale` 첫 인자, 한글 키 없이

**Files:**
- Modify: `src/app/[locale]/map/_lib/to-map-people.ts`
- Test: `src/app/[locale]/map/_lib/to-map-people.test.ts`

**Interfaces:**
- Consumes: `characterView(locale, character)` (`@/i18n/messages/characters`), saju-core `characterOf`·`STEMS`·`BRANCH_HAP`·`BRANCH_CHUNG`·`generatedBy`·`elementGenerates`·`elementControls`.
- Produces:
  - `centerOf(locale: Locale, name: string, birth: BirthLite): MapCenter | null`
  - `toMapPerson(locale: Locale, centerDay: DayPillarInput, row: MapPersonRow): MapPerson | null`
  - `dayPillarOf`·`pickMapCenter` 는 그대로.

구역 판정은 `getRelation` 의 kind(한글 리터럴) 대신 두 일간 오행으로 직접: 같으면 `beside`, `generatedBy(mine) === theirs` 면 `fill`, `elementGenerates(mine) === theirs` 면 `express`, `elementControls(mine) === theirs` 면 `move`, 나머지 `refine`. 소구역은 `BRANCH_HAP[center.branch] === day.branch` → `yukhap`, `BRANCH_CHUNG[…]` → `chung`, 아니면 `none`. `sameDayPillar` 는 천간·지지 둘 다 같을 때.

- [ ] **Step 1: 기존 테스트의 호출을 `locale` 첫 인자(`"ko"`)로 바꾸고, 새 테스트 셋을 더한다**

```ts
it("구역·소구역은 엔진 getRelation 과 60갑자 전부에서 같다", () => {
  const ROLE_OF: Record<RelationKind, RelationRole> = { 생아: "fill", 비아: "beside", 아생: "express", 아극: "move", 극아: "refine" };
  for (let n = 0; n < 60; n++) {
    const day = dayPillarOf(shift(n))!;
    const rel = getRelation(CENTER, day);
    const person = toMapPerson("ko", CENTER, row(String(n), shift(n)))!;
    expect(person.role, `n=${n}`).toBe(ROLE_OF[rel.kind]);
    expect(person.feature, `n=${n}`).toBe(rel.badges[0] === "육합" ? "yukhap" : rel.badges[0] === "충" ? "chung" : "none");
    expect(person.sameDayPillar, `n=${n}`).toBe(rel.badges[0] === "동일일주");
  }
});

it("장면명은 characterView 를 거친 그 언어의 것", () => {
  const b = solar(BASE.year, BASE.month, BASE.day);
  const expected = characterView("en", characterOf("경", "진")).scene.name;
  expect(toMapPerson("en", CENTER, row("x", b))!.sceneName).toBe(expected);
  expect(centerOf("en", "Kim", b)!.sceneName).toBe(expected);
});
```

- [ ] **Step 2: 실패를 확인한다**

Run: `npx vitest run src/app/[locale]/map/_lib/to-map-people.test.ts`
Expected: FAIL — 인자 수·타입 불일치.

- [ ] **Step 3: `to-map-people.ts` 를 고친다** — 위 시그니처. `ROLE_OF`·`FEATURE_OF`·`getRelation` import 를 지우고 `roleOf(mine: Element, theirs: Element): RelationRole`·`featureOf(center: DayPillarInput, day: DayPillarInput): Feature` 를 모듈 안 함수로 둔다. 머리 주석에 "한글 키를 쓰지 않는 이유(잔존 검사)와 엔진 대조 테스트" 한 줄.

- [ ] **Step 4: 통과를 확인한다**

Run: `npx vitest run src/app/[locale]/map/_lib/to-map-people.test.ts`
Expected: PASS.

- [ ] **Step 5: 커밋**

```bash
git add src/app/[locale]/map/_lib/to-map-people.ts src/app/[locale]/map/_lib/to-map-people.test.ts
git commit -m "feat(i18n): 지도 사람 변환에 locale — 장면명은 characterView, 구역은 오행 헬퍼로

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 4: `map/[share]/page.tsx` — `params.locale` 과 사전 메타데이터

**Files:**
- Modify: `src/app/[locale]/map/[share]/page.tsx`

**Interfaces:**
- Consumes: Task 3 의 `centerOf(locale, …)`·`toMapPerson(locale, …)`, `t(locale).meta` (Task 1).
- Produces: `Params = { params: Promise<{ locale: Locale; share: string }> }`. `loadMap(locale, shareId)` (cache 키에 locale 포함).

- [ ] **Step 1: 고친다** — `generateMetadata` 는 `{ locale, share } = await params` 로 `t(locale).meta.title` / `meta.titleOf(map.center.name)` / `meta.description(people.length)`. `MapPage` 도 같은 `locale` 을 `loadMap` 에 넘긴다. 레이아웃이 잘못된 locale 을 이미 404 로 끊으므로 여기서 다시 검사하지 않는다(`src/app/[locale]/layout.tsx`).

- [ ] **Step 2: 타입 검사**

Run: `npm run typecheck`
Expected: PASS.

- [ ] **Step 3: 커밋**

```bash
git add src/app/[locale]/map/[share]/page.tsx
git commit -m "feat(i18n): 지도 공유 페이지 제목·설명을 사전으로

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 5: 다섯 컴포넌트의 문구를 사전으로, 잔존 검사 통과

**Files:**
- Modify: `src/app/[locale]/map/_components/AddPersonModal.tsx`, `MapHeader.tsx`, `MapShell.tsx`, `PeopleList.tsx`, `SelfCore.tsx`, `World.tsx`
- Modify: `src/i18n/no-hangul-in-ui.test.ts` — `PENDING` 의 "B1 — 지도" 주석 줄과 아홉 경로를 지운다.

**Interfaces:**
- Consumes: `t(locale)` (`@/i18n/messages/map`), `t as common` (`@/i18n/messages/common`), `useLocale()` (`@/i18n/client`).
- Produces: `SelfCore({ locale })`, `World({ locale, … })` (Task 2 에서 이미 받는다면 `SelfCore` 에 넘기는 줄만 추가).

문구 ↔ 키 대응:
- `MapHeader`: `navigator.share({ title: common(locale).terms.map })`, `header.share`·`header.copied`·`header.copyFailed`.
- `MapShell`: `World` 의 `loading` 은 모듈 상단 화살표 함수라 훅을 못 쓴다 — `function WorldLoading() { const locale = useLocale(); … }` 컴포넌트로 바꿔 `shell.loading`. `handleDelete` 의 네 토스트 → `shell.deleteOffline`·`deleteGone`·`deleteForbidden`·`deleteFailed`.
- `PeopleList`: `전체 <span>{n}</span>명` → `const [before, after] = m.list.total(people.length)` 로 `{before}<span …>{people.length}</span>{after}`. `list.addSelf`·`list.sameDayPillar`·`list.remove`·`list.removeLabel(name)`.
- `SelfCore`: `locale` prop → `t(locale).self`.
- `AddPersonModal`: `useLocale()`. 상단 작은 글 → `common(locale).terms.map`, `add.title`(h2 와 `aria-label`), `add.desc`, `add.name`, `add.namePlaceholder`, `add.birth`, 양력/음력 → `common(locale).terms.calendar.solar/lunar`, 년·월·일 → `add.units.*`, `aria-label` 생년·생월·생일 → `add.fieldLabels.*`, `add.birthInvalid`/`add.timeHint`, 윤달 글과 `Toggle label` → `common(locale).terms.calendar.leapMonth`, 버튼 → `add.sending` / `add.submitFor(name)` / `add.submit`, `add.later`, `json.error ?? add.fallbackError`, `add.networkError`. 자리표시자 숫자(`1993`·`04`·`12`)는 한글이 아니라 그대로.

- [ ] **Step 1: 잔존 검사에서 B1 줄을 지우고 실패를 확인한다**

Run: `npx vitest run src/i18n/no-hangul-in-ui.test.ts`
Expected: FAIL — 다섯 컴포넌트 경로와 첫 한글 줄이 `hits` 에 나열된다(`_data/roles.ts`·`relation-notes.ts`·`to-map-people.ts` 는 Task 2·3 으로 이미 깨끗하다).

- [ ] **Step 2: 여섯 파일을 위 대응대로 고친다**

- [ ] **Step 3: 잔존 검사·전체 검사**

Run: `npx vitest run src/i18n/no-hangul-in-ui.test.ts` → PASS
Run: `npm run lint` · `npm run typecheck` · `npm test` → 전부 PASS

- [ ] **Step 4: 커밋**

```bash
git add src/app/[locale]/map/_components src/i18n/no-hangul-in-ui.test.ts
git commit -m "feat(i18n): 지도 화면 문구를 map 사전으로, 잔존 검사의 B1 묶음 제거

Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>"
```

---

### Task 6: 브라우저 확인

**Files:** 없음(확인만). `.env.local` 은 메인 체크아웃에서 워크트리로 복사돼 있다.

- [ ] **Step 1:** `preview_start` `saju-dev`(3021). 로그인 없이 보이는 화면은 `/map/[share]` 다 — `/ko/map` 은 로그인으로 보낸다. 로그인 세션이 없으면 dev DB 의 기존 지도 shareId 를 쓰거나, `/{locale}/login` 뒤 `/map` 으로 들어간다.
- [ ] **Step 2:** `/ja/map/[share]`, `/en/map/[share]`, `/zh/map/[share]` 에서 헤더 버튼·인원수·구역 배지·행 별명·메모 단락·추가 모달이 그 언어인지 `read_page` 로 확인하고 스크린샷을 남긴다. 배지(52px)에서 en 별명이 잘리거나 이웃과 겹치면 번역을 줄인다.
- [ ] **Step 3:** 고칠 것이 있으면 Task 1 사전만 고치고 `map.test.ts` 를 다시 돌려 커밋한다.

---

## Self-Review

- **Spec coverage**: §3 모양(Task 1), §4 읽는 방식·순수 모듈 `locale` 첫 인자(Task 3)·메타데이터(Task 4)·접근성 문구(`aria-label` 들, Task 5)·캔버스 안 컴포넌트(Task 2·5), §6 parity·no-hangul·잔존 검사(Task 1·5)·브라우저(Task 6). 브리프의 `relationKindLabel`·`relationBadgeLabel` 은 지도가 귀인·찰떡 같은 라벨을 화면에 그리지 않아 부를 자리가 없다 — 회신에 적는다.
- **Type consistency**: `displayTitle(locale, role, feature)`·`regionName(locale, role)`·`relationNote(locale, myElement, role, feature)`·`centerOf(locale, name, birth)`·`toMapPerson(locale, centerDay, row)`·`list.total(n): readonly [string, string]` 를 Task 1~5 가 같은 이름으로 쓴다.
- **Review Focus**: 다섯 줄 모두 Task 1·3·4 의 테스트에 박혀 있다.
- **Proportion**: 사전 값 자체(40문장 × 3언어)는 계획이 아니라 구현이다. 계획은 키 모양·번역 결정표·테스트만 든다.
