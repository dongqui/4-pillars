# D1 엔진 표시명 ja·en·zh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `saju`·`characters`·`relations` 네임스페이스의 ja·en·zh 스텁(`export const ja: typeof ko = ko;`)을 실제 리터럴로 바꿔 `no-hangul.test.ts` 의 `it.todo` 셋을 `it` 으로 푼다.

**Architecture:** A 단계가 만든 `index.ts` 어댑터와 `ko.ts` 는 그대로 두고, 아홉 파일 `{saju,characters,relations}/{ja,en,zh}.ts` 만 `typeof ko` 모양의 리터럴로 채운다. 용어(천간·지지·오행·십성·음양·육합·충)는 `common.terms` 가 들고 어댑터가 거기서 읽으므로 여기선 새 번역을 만들지 않는다. 검증은 `expectParity`(키 트리·빈 값), `hangulLeaves`(함수 본문까지 한글 없음), 그리고 장면명 길이 가드다.

**Tech Stack:** TypeScript, vitest. 파일 쓰기는 Bash heredoc·Edit (PowerShell 은 한글을 깨뜨린다).

**Spec:** `docs/superpowers/specs/2026-10-20-ui-copy-i18n-design.md` §1 문체·용어표, §4 "엔진 표시명 (D)". 브리프: `docs/superpowers/plans/2026-10-21-ui-copy-i18n-briefs.md` "모든 세션에 공통"·"D1".

## Global Constraints

- 고치는 파일: `src/i18n/messages/{saju,characters,relations}/{ja,en,zh}.ts` 아홉 개, `src/i18n/messages/no-hangul.test.ts`, 그리고 스텁 전제를 단정하는 기존 테스트 두 줄(`saju.test.ts` "D1 전 스텁", `characters.test.ts` "스텁 상태의 ja"). `ko.ts`·`index.ts`·`common/*`·`parity.ts` 는 손대지 않는다.
- 각 파일 모양: `import type { ko } from "./ko"; export const ja: typeof ko = { … };` 스텁 머리의 "D1 전까지 ko 폴백" 주석은 지운다. ko 가 `as Record<…>` 로 캐스팅한 자리는 같은 캐스팅을 쓴다(`import type` 으로 타입만 가져온다).
- 함수 값은 함수로, 튜플(`chips` 3개, `roles` 2개)은 같은 길이로, `null` 은 `null` 로. 빈 문자열 금지.
- 문체: ja です・ます(경어를 올리지 않는다), en 과장·느낌표 없는 2인칭·축약형 허용, zh 간체·你. 길이 ko 의 1.3배 이하, 칩·라벨은 1.0배 목표.
- 캐릭터 카피 원칙(characters-60.ts 머리): 해요체의 결, 단정 금지, 최상급·선천성 표현 배제. 장면명은 한 줄.
- 장면명 길이 가드(카드 `[...scene.name].length <= 9 ? 84 : 72`): ja·zh `<= 10`(ko 최대가 10), en `<= 20`(72px 라틴 글자 20자 ≈ 84px CJK 9자 폭).
- 함수 본문에도 한글 금지 — `hangulLeaves` 가 `toString()` 을 본다. 키(`신강`·`갑자`·`육합`)는 엔진 리터럴이라 그대로.
- `common.terms` 에 이미 있는 낱말은 그 값을 그대로 쓴다: 용신 ja/zh `用神`·en `Useful God`, 육합 `六合`/`Six Harmony`/`六合`, 충 `沖`/`Clash`/`冲`, 오행·음양·십성 그룹.

### 이 계획이 확정하는 용어 (common 에 없는 것)

| ko | ja | en | zh |
|---|---|---|---|
| 신강 · 중화 · 신약 | 身強 · 中和 · 身弱 | Strong · Balanced · Weak | 身强 · 中和 · 身弱 |
| 삼합 · 형 · 해 · 파 · 원진 | 三合 · 刑 · 害 · 破 · 怨嗔 | Three Harmony · Punishment · Harm · Break · Resentment | 三合 · 刑 · 害 · 破 · 怨嗔 |
| 또래 · 터울 · 한 세대 차 | 同年代 · 年の差 · 一世代差 | Peers · Age gap · A generation apart | 同龄 · 有年龄差 · 相差一代 |
| 희신 | 喜神 | Favorable God | 喜神 |
| 패밀리 label 갑목…계수 | 甲木…癸水 | Yang Wood · Yin Wood · Yang Fire · Yin Fire · Yang Earth · Yin Earth · Yang Metal · Yin Metal · Yang Water · Yin Water | 甲木…癸水 |
| 패밀리 name 큰나무형…이슬형 | 大樹タイプ · 野花タイプ · 太陽タイプ · 灯火タイプ · 山脈タイプ · 野原タイプ · 鉄タイプ · 宝石タイプ · 海タイプ · 露タイプ | Great Tree · Wildflower · Sun · Lantern · Mountain · Meadow · Iron · Gem · Ocean · Dew | 大树型 · 野花型 · 太阳型 · 灯火型 · 山脉型 · 田野型 · 铁型 · 宝石型 · 大海型 · 露水型 |
| 귀인 · 단짝 · 내 사람 · 오른팔 · 스승 | 恩人 · 相棒 · 身内 · 右腕 · 師 | Benefactor · Kindred · My people · Right hand · Mentor | 贵人 · 搭档 · 自己人 · 得力助手 · 导师 |
| 찰떡 · 불꽃 · 쌍둥이 | ぴったり · 火花 · 双子 | Perfect fit · Sparks · Twins | 天生一对 · 火花 · 双胞胎 |

en 패밀리 label 을 `Yang Wood` 로 두는 이유: 스펙이 en 에 로마자(Gap)를 금하고, `family.hanja`(甲木)는 카드가 이미 따로 그린다. 음양+오행은 `common.terms` 의 영어 조합이다.

## Review Focus

- `roles` 가 `null` 인 유형(crush·lover…)에 ja 가 튜플을 넣으면 `expectParity` 의 키 트리가 어긋난다 — Task 2 의 parity 가 잡는다.
- `chips` 가 2개나 4개면 키 트리가 어긋난다 — Task 3 의 parity 가 잡는다.
- en 장면명이 길어 카드 한 줄을 넘친다 — Task 3 의 길이 가드 테스트 + 브라우저 확인.
- `basis`·`yongsinTag`·`elementProfile.*` 함수 본문에 한글 주석이나 리터럴이 남는다 — `no-hangul` 이 `toString()` 으로 잡는다.
- `elementProfileCopy("ja", balanced)` 가 ko 문장을 돌려준다(스텁 잔존) — Task 1 의 테스트가 `strengthName("ja")` 와 함께 단정한다.

---

### Task 1: `saju` ja·en·zh

**Files:**
- Modify: `src/i18n/messages/saju/ja.ts`, `en.ts`, `zh.ts` (스텁 → 리터럴)
- Modify: `src/i18n/messages/saju/saju.test.ts` ("D1 전 스텁" 테스트 교체)
- Modify: `src/i18n/messages/no-hangul.test.ts` (`saju` 추가, todo 제거)

**Interfaces:**
- Consumes: `ko` 의 모양 — `strength`, `tie`, `ageGap`, `yongsinTag(kind, element)`, `elementProfile.{balanced, summary(dominant, lacking), guiin(lacking), absentNote(lacking)}`.
- Produces: 없음 (어댑터는 그대로).

- [ ] **Step 1: 스텁 단정 테스트를 번역 단정으로 바꾼다**

`saju.test.ts` 의 `"D1 전 스텁: …"` 을 지우고:

```ts
it("saju 고유 값은 언어별 — 강약·육합충·나이차·용신 태그", () => {
  expect(strengthName("ja", "신강")).toBe("身強");
  expect(strengthName("en", "중화")).toBe("Balanced");
  expect(strengthName("zh", "신약")).toBe("身弱");
  expect(tieName("en", "원진")).toBe("Resentment");
  expect(ageGapName("ja", "한 세대 차")).toBe("一世代差");
  expect(yongsinTag("en", "yongsin", "목")).toBe("Useful God · Wood");
  expect(yongsinTag("zh", "huisin", "화")).toBe("喜神 · 火");
});

it("오행 프로필 문장은 그 언어의 오행 이름을 넣는다", () => {
  const v = { dominant: "목", lacking: "금", absent: ["금"], isBalanced: false } as const;
  const en = elementProfileCopy("en", v);
  expect(en.summary).toContain("Wood");
  expect(en.guiin).toContain("Metal");
  expect(en.absentNote).toContain("Metal");
  expect(elementProfileCopy("ja", { ...v, isBalanced: true }).summary).toBe(messages.ja.elementProfile.balanced);
});
```

`tieName`·`ageGapName` 을 import 에 더한다.

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/i18n/messages/saju`
Expected: FAIL — `"신강"` 이 `"身強"` 과 다르다.

- [ ] **Step 3: `ja.ts`·`en.ts`·`zh.ts` 를 리터럴로 쓴다**

위 용어표대로. `elementProfile` 문장(ko: "오행이 고르게 퍼져 있는 구성이에요." / "{d} 기운이 많고 {l} 기운이 적은 구성이에요." / "{l} 기운을 지닌 친구가 특히 귀해요." / "{l} 기운은 원국에 한 글자도 없어요.") 은 ja です体, en 2인칭("Your chart leans {d} and runs short on {l}."), zh 你. `yongsinTag` 는 `${kind === "yongsin" ? "用神" : "喜神"} · ${element}` 꼴.

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/i18n/messages/saju`
Expected: PASS (parity 포함).

- [ ] **Step 5: `no-hangul.test.ts` 에 `saju` 를 넣고 todo 를 지운다**

`import { messages as saju } from "./saju";` + `NAMESPACES` 에 `saju`, `it.todo("saju — …")` 삭제.

Run: `npx vitest run src/i18n/messages/no-hangul`
Expected: PASS, `saju.ja`·`saju.en`·`saju.zh` 세 케이스가 보인다.

- [ ] **Step 6: Commit**

```bash
git add src/i18n/messages/saju src/i18n/messages/no-hangul.test.ts
git commit -m "feat(i18n): saju 사전 ja·en·zh — 강약·육합충·나이차·용신 태그·오행 프로필 문장"
```

---

### Task 2: `relations` ja·en·zh

**Files:**
- Modify: `src/i18n/messages/relations/ja.ts`, `en.ts`, `zh.ts`
- Modify: `src/i18n/messages/relations/relations.test.ts` (언어별 단정 한 케이스 추가)
- Modify: `src/i18n/messages/no-hangul.test.ts` (`relations` 추가, todo 제거)

**Interfaces:**
- Consumes: `ko` 의 모양 — `types[10].{label, roles: [a,b]|null}`, `sections[10][5].{category, title}`, `fixedSections[5].{category, title|null}`, `kinds[5].{name, hint}`, `badges[3].{name, hint}`. `FixedSectionKey`·`SectionCopy` 타입은 `./ko` 에서 가져온다.
- Produces: 없음.

- [ ] **Step 1: 언어별 단정 테스트**

`relations.test.ts` 의 첫 `describe` 에:

```ts
it("ja·en·zh 는 자기 말 — 역할 튜플과 총평 null 은 모양이 같다", () => {
  expect(relationLabel("en", "lover")).toBe("Partner");
  expect(roleLabels("ja", "parent")).toEqual(["親", "子"]);
  expect(roleLabels("zh", "lover")).toBeNull();
  expect(fixedSectionCopy("en", "verdict")).toEqual({ category: "Overall", title: null });
  expect(relationKindLabel("zh", "생아").name).toBe("贵人");
  expect(relationBadgeLabel("ja", "동일일주").name).toBe("双子");
});
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/i18n/messages/relations`
Expected: FAIL — `"연인"` 이 `"Partner"` 와 다르다.

- [ ] **Step 3: 세 파일을 리터럴로 쓴다**

유형 라벨 en: 썸 Crush · 연인 Partner · 배우자 Spouse · 부모-자녀 Parent & child · 형제/자매 Siblings · 친구 Friend · 직장 상하 Boss & subordinate · 사업 파트너 Business partner · 선생-제자 Teacher & student · 기타 Other. 역할 en: ["Parent","Child"] · ["Boss","Subordinate"] · ["Teacher","Student"]. ja: 恋人未満 · 恋人 · 配偶者 · 親子 · きょうだい · 友人 · 上司と部下 · ビジネスパートナー · 師弟 · その他, 역할 ["親","子"]·["上司","部下"]·["先生","弟子"]. zh: 暧昧 · 恋人 · 配偶 · 亲子 · 兄弟姐妹 · 朋友 · 上下级 · 事业伙伴 · 师生 · 其他, 역할 ["父母","子女"]·["上级","下级"]·["老师","学生"]. 섹션 50 칸의 category·title 과 고정 5 섹션(총평 title `null`), kinds·badges 의 name 은 용어표, hint 는 ko 한 줄을 그 언어로.

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/i18n/messages/relations`
Expected: PASS.

- [ ] **Step 5: `no-hangul.test.ts` 에 `relations` 추가, todo 삭제**

Run: `npx vitest run src/i18n/messages/no-hangul`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/i18n/messages/relations src/i18n/messages/no-hangul.test.ts
git commit -m "feat(i18n): relations 사전 ja·en·zh — 관계 유형·섹션 제목·관계 종류·배지"
```

---

### Task 3: `characters` ja·en·zh

**Files:**
- Modify: `src/i18n/messages/characters/ja.ts`, `en.ts`, `zh.ts`
- Modify: `src/i18n/messages/characters/characters.test.ts` ("스텁 상태의 ja" 교체 + 장면명 길이 가드)
- Modify: `src/i18n/messages/no-hangul.test.ts` (`characters` 추가, todo 제거)

**Interfaces:**
- Consumes: `ko` 의 모양 — `families[10].{name,label}`, `principles[12]`, `characters[60].{sceneName, hook, chips:[3], desc, shadow}`, `basis({familyLabel, branch, group, principle})`. 키 목록은 `CHARACTER_KEYS`(characters-60.ts), `Branch` 12, `Stem` 10. ja·en·zh 는 ko 와 달리 엔진을 import 하지 않는다 — 타입만 `import type { Branch, CharacterCopy, CharacterKey, Stem } from "@/lib/saju-core"`.
- Produces: 없음.

- [ ] **Step 1: 스텁 단정을 번역 단정으로 바꾸고 길이 가드를 더한다**

`"characterView 는 같은 모양의 새 객체를 돌려준다 — 스텁 상태의 ja 도…"` 의 마지막 줄 `expect(v.scene.name).toBe(c.scene.name)` 을 `expect(v.scene.name).not.toBe(c.scene.name)` 으로 바꾸고 제목에서 "스텁 상태의 ja 도 카드가 깨지지 않는다" 를 "ja 는 장면명이 바뀐다" 로. 추가:

```ts
it("basis 는 그 언어의 패밀리 라벨·지지·십성 그룹을 조립한다", () => {
  const c = characterOf("갑", "자");
  expect(characterView("en", c).internal.basis).toBe(
    "Yang Wood Day Master sitting on 子 (Resource, deep water · midnight)",
  );
  expect(characterView("ja", c).family.label).toBe("甲木");
});

it("장면명은 한 줄 — ja·zh 10자, en 20자 이하 (CharacterCard 의 9자 분기 기준)", () => {
  for (const key of CHARACTER_KEYS) {
    expect([...messages.ja.characters[key].sceneName].length, `ja ${key}`).toBeLessThanOrEqual(10);
    expect([...messages.zh.characters[key].sceneName].length, `zh ${key}`).toBeLessThanOrEqual(10);
    expect([...messages.en.characters[key].sceneName].length, `en ${key}`).toBeLessThanOrEqual(20);
  }
});
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/i18n/messages/characters`
Expected: FAIL — `not.toBe` 와 basis 단정.

- [ ] **Step 3: `ja.ts` 를 쓴다**

families 용어표, principles 12(자 "深い水・真夜中", 축 "凍った泥・夜明け前", 인 "森・夜明け", 묘 "草・朝", 진 "沃土・龍", 사 "燃え盛る火", 오 "真昼の火", 미 "乾いた土・実りの前", 신 "岩・鉄鉱", 유 "実った金・夕暮れ", 술 "乾いた丘・黄昏", 해 "広い水"), 60 캐릭터(장면명 ≤10자, hook 한 구, chips 3, desc 2문장 です・ます, shadow 1문장), `basis: (p) => \`${p.familyLabel}の日干が${p.branch}（${p.group}、${p.principle}）の上に座る構造\``.

- [ ] **Step 4: `en.ts` 를 쓴다**

families 용어표(label `Yang Wood`…), principles(자 "deep water · midnight", 축 "frozen mud · before dawn", 인 "forest · dawn", 묘 "grass · morning", 진 "rich soil · dragon", 사 "blazing fire", 오 "midday fire", 미 "dry earth · before harvest", 신 "rock · iron ore", 유 "ripened metal · evening", 술 "dry hill · dusk", 해 "wide water"), 60 캐릭터(장면명 ≤20자 2–3 단어, 예 "Oak by Deep Water"), `basis: (p) => \`${p.familyLabel} Day Master sitting on ${p.branch} (${p.group}, ${p.principle})\``.

- [ ] **Step 5: `zh.ts` 를 쓴다**

families 용어표, principles(자 "深水·深夜", 축 "冻泥·黎明前", 인 "森林·拂晓", 묘 "青草·清晨", 진 "沃土·龙", 사 "烈火", 오 "正午之火", 미 "干土·结果前", 신 "岩石·铁矿", 유 "熟金·傍晚", 술 "干丘·黄昏", 해 "宽广的水"), 60 캐릭터(장면명 ≤10자), `basis: (p) => \`${p.familyLabel}日干坐于${p.branch}（${p.group}，${p.principle}）的结构\``.

- [ ] **Step 6: 통과 확인**

Run: `npx vitest run src/i18n/messages/characters`
Expected: PASS (parity 가 60×(1+1+3+1+1) 키 트리를 본다).

- [ ] **Step 7: `no-hangul.test.ts` 에 `characters` 추가, 마지막 todo 삭제**

Run: `npx vitest run src/i18n/messages/no-hangul`
Expected: PASS, todo 0.

- [ ] **Step 8: Commit**

```bash
git add src/i18n/messages/characters src/i18n/messages/no-hangul.test.ts
git commit -m "feat(i18n): characters 사전 ja·en·zh — 60 캐릭터 카피·패밀리·일지 원리·판정 근거"
```

---

### Task 4: 전체 검증과 화면 확인

**Files:** 없음 (검증만).

- [ ] **Step 1: lint·typecheck·test**

Run: `npm run lint && npm run typecheck && npm run test`
Expected: 셋 다 0 exit. `no-hangul` 의 todo 0.

- [ ] **Step 2: dev 서버 화면**

`.env.local` 을 메인 체크아웃 `C:\Users\kimwi\OneDrive\Desktop\dev\4-pillars\.env.local` 에서 워크트리로 복사(추적되지 않는 파일, 커밋하지 않는다). `preview_start {name: "saju-dev"}` 뒤 `/ja`(랜딩 캐릭터 카드 스택 — 장면명·훅·칩이 일본어, 한 줄), `/en`(장면명 72px 에 한 줄 수용), `/en/report`(근거 패널 태그 "Strong"·"Useful God · Wood"). 스크린샷 저장.

- [ ] **Step 3: 회신**

브랜치 이름 `claude/elegant-goodall-655ed6` 와 "common 후보"(희신·신강·중화·신약 — 리포트·궁합이 같이 쓰면 common 으로 올릴 것) 를 적는다.
