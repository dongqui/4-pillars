# P3 UI 카피 i18n — 병렬 세션 브리프 (B1 · B2 · B3 · D1 · D2)

A 단계(`claude/ui-copy-i18n-29ea8b`, 계획 `2026-10-21-ui-copy-i18n-stage-a.md`)가 끝난 커밋에서 가지 친 다섯 세션의 브리프다. 각 세션은 자기 절만 읽으면 된다. 통합(이 브랜치로 머지)과 C 단계(API 오류)는 A 세션이 한다.

## 모든 세션에 공통

- **읽을 것**: 스펙 `docs/superpowers/specs/2026-10-20-ui-copy-i18n-design.md` (§1 문체·용어표, §3 사전 구조, §4 읽는 방식, §5 공유 파일 규칙, §6 테스트). 본보기: `src/i18n/messages/landing/`(라우트 사전), `src/i18n/messages/support/`(함수 값·튜플·null), `src/i18n/messages/report/`·`relations/`(엔진·레지스트리 문구를 **리터럴로 복사**하고 테스트로 원본과 대조 — 런타임 import 는 프롬프트를 클라이언트 번들에 싣는다). 먼저 superpowers:writing-plans 로 자기 계획을 쓰고 TDD 로 구현한다.
- **A 가 만든 인터페이스 (바꾸지 않는다)**:
  - `src/i18n/messages/parity.ts`: `expectParity(messages)`, `hangulLeaves(obj)`.
  - `src/i18n/messages/common`: `terms`(사주 용어표 — 천간·지지·오행·음양·십성·십성 그룹·달력·이용권 등), `confirm/cancel/save/delete/login/logout/start/free/member/brandMark`, `tickets(n)`, `unknownTime`, `birthLabel(date, time|null)`, `legal.{terms,privacy}`.
  - `src/i18n/format.ts`: `formatNumber`, `formatDate(locale,{y,m,d})`, `formatTime(locale,{h,m})`, `formatYearMonth(locale,{y,m})`. 라우트 안에 포맷 함수를 새로 두지 않는다.
  - `src/i18n/messages/saju`: `stemName, branchName, elementName, yinYangName, tenGodName, tenGodGroupName, strengthName, tieName, ageGapName, yongsinTag, elementProfileCopy, elementSlug, ELEMENT_ORDER, isYang`.
  - `src/i18n/messages/characters`: `characterView(locale, character)`.
  - `src/i18n/messages/relations`: `relationLabel, roleLabels, sectionCopy, fixedSectionCopy, relationKindLabel, relationBadgeLabel`.
  - `src/lib/profiles/option.ts`: `birthLabelOf(locale, …)`, `toPersonOption(locale, row)`. `src/lib/auth/display-name.ts`: `resolveDisplayName(user, locale)`. `src/components/loading/presets.ts`: `loadingPresets(locale)`, `loadingTips(locale)`.
- **네임스페이스 모양**: `src/i18n/messages/<ns>/{ko,ja,en,zh,index}.ts` + `<ns>.test.ts`(`expectParity`). `ko.ts` 는 `as const` 없이, 다른 언어는 `export const ja: typeof ko = {…}`. 보간은 함수 값, 고정 개수는 튜플, 없는 줄은 `null`(빈 문자열 금지). 서버 컴포넌트·페이지는 `params.locale`/`getLocale()`, 클라이언트는 `useLocale()`. 순수 `_lib/to-*.ts` 는 `locale` 첫 인자. 자체 `metadata` 상수가 있는 페이지는 `generateMetadata` 로 바꿔 `t(locale).meta.title` + `common.serviceName`.
- **문체**: ko 값은 지금 화면 그대로(한 글자도 다듬지 않는다). ja です・ます, en 과장 없는 2인칭, zh 간체·你. 길이 ko 의 1.3배 이하. 용어는 `common.terms` 와 같게.
- **손대지 않는다**: `src/i18n/messages/common/*`, `src/i18n/format.ts`, `parity.ts`, 스텁의 `ko.ts`(saju·characters·relations), 다른 세션의 라우트 폴더, 프롬프트·레지스트리 지시문, `formatWon`·통화, `(legal)`. common 에 넣고 싶은 낱말은 자기 네임스페이스에 두고 회신에 "common 후보" 로 적는다.
- **완료 기준**: `src/i18n/no-hangul-in-ui.test.ts` 의 `PENDING` 에서 자기 묶음의 줄을 전부 지우고 통과. `src/i18n/messages/no-hangul.test.ts` 의 `NAMESPACES` 에 자기 네임스페이스 추가. 기존 테스트는 `t("ko")` 참조로 고치되 검사 의미 유지. `npm run lint`·`typecheck`·`test` 통과. dev 서버 `saju-dev`(포트 3021, `preview_start`)로 `/ja` `/en` `/zh` 화면 확인(스크린샷). 자기 브랜치에 `feat(i18n): 한국어 한 줄` + `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>` 로 커밋. 머지는 하지 않는다 — 끝나면 브랜치 이름과 "common 후보" 를 회신.
- **환경**: Bash 샌드박스가 복합 git 명령·xargs·변수 인자 sed 를 거부한다(경로 리터럴, git 은 단순 명령). PowerShell 로 소스를 쓰면 한글이 깨진다(Bash heredoc·Edit 도구). `python3` 는 스토어 스텁이라 동작하지 않는다. `next/link` 직접 import 금지(`src/i18n/Link`), `redirect`·`router.push` 는 `localePath`.

## B1 — 지도 (`map`)

- 네임스페이스 `map`. 파일: `PENDING` 의 "B1 — 지도" 묶음(`map/[share]/page.tsx`, `_components/{AddPersonModal,MapHeader,MapShell,PeopleList,SelfCore}.tsx`, `_data/{relation-notes,roles}.ts`, `_lib/to-map-people.ts`).
- `_data/roles.ts` 의 `ROLE_LABELS`·`FEATURE_LABELS`(六合·沖 은 한자 그대로), `_data/relation-notes.ts` 의 `NATURE_WORDS` 와 25+15 문장은 `map` 사전으로. 관계 메모의 원칙(판단하지 않는다, 六合/沖 같은 무게, 길이 비 70% 테스트)은 네 언어에 같이 적용.
- `_lib/to-map-people.ts` 는 `characterView(locale, …)` 와 `relationKindLabel/relationBadgeLabel` 을 거친다. `map/[share]/page.tsx` 의 `generateMetadata` 제목(`"관계 지도"`, `` `${name}님의 관계 지도` ``)은 사전 함수.
- 궁합·지도가 같이 쓰는 관계 종류(귀인·단짝·찰떡…)는 `relations` 스텁이 들고 있다 — `map` 사전에 다시 쓰지 않는다.

## B2 — 궁합 · 상담 (`match`, `consult`)

- 네임스페이스 `match`, `consult`. 파일: `PENDING` 의 "B2 — 궁합·상담" 묶음.
- 관계 유형 라벨·고정 역할 표시명·유형별 섹션 제목은 `relations` 어댑터(`relationLabel`, `roleLabels`, `sectionCopy`, `fixedSectionCopy`)를 쓴다. `match/[id]/_lib/to-section-headings.ts` 는 `locale` 을 받아 어댑터를 읽는다 — 자기 FIXED 상수를 지우고 `fixedSectionCopy` 로. 전송하는 역할 값은 `relation-types.ts` 의 한국어 그대로(스펙 §3).
- `MatchForm`·`NewPersonForm` 은 P2 가 바꾼 모양 그대로 옮긴다(국가 콤보박스 문구는 이미 `country` 사전). `personOptionFromInput(locale, …)`·`newCounterpartOption(locale, …)` 은 A 가 이미 인자를 넣었다.
- 상담의 `ChatRoom`·`ConsultBoard` 가 보여주는 `body.error` 폴백 문구만 사전으로 옮기고, API 오류 문구 자체는 C 몫이라 그대로 둔다.
- `match/page.tsx`·`consult/page.tsx`·`consult/[id]/page.tsx` 의 `metadata` → `generateMetadata`.

## B3 — 홈 · 흐름 · 결제 · 로그인 (`home`, `flow`, `checkout`, `login`)

- 네임스페이스 넷. 파일: `PENDING` 의 "B3 — 홈·흐름·결제·로그인" 묶음(`src/lib/flows/context.ts` 의 상황 라벨 포함 — `value` 는 코드, `label` 만 `flow` 사전으로; `careerTitle` 같은 순수 함수는 `locale` 첫 인자).
- 흐름의 `_lib/to-confirm.ts` 의 `formatPeriod`·`formatRangeLabel` 은 `formatYearMonth`/`formatDate` 와 `flow` 사전 함수로 바꾼다("2027년 2월 초부터 …" 는 함수 값). 라우트에 포맷 함수를 남기지 않는다.
- 홈의 `ExploreGrid` 는 `featurePriceLabel`(가격) 만 쓴다 — 가격 문자열은 그대로, 라벨(`"· 일부 무료"` 등)은 `home` 사전. `HomeIdentity`·`to-home-entry.ts` 는 `characterView(locale, …)`.
- 결제: `formatKrw`·원화 표기는 P5 라 그대로. `checkout/_lib/pricing.ts` 의 "장당" 같은 문구만 사전. 포트원 `packageOrderName`(PG 주문명)은 손대지 않는다.
- 로그인: `providers.tsx` 의 공급자 표시명(카카오·네이버 등 고유명사)은 언어별 표기(ja カカオ 등)로.
- `home/page.tsx` 의 `metadata` → `generateMetadata`.

## D1 — 엔진 표시명 (`saju`, `characters`, `relations` 채우기)

- 파일: `src/i18n/messages/{saju,characters,relations}/{ja,en,zh}.ts` 만. 지금은 `export const ja: typeof ko = ko;` 스텁이다 — 같은 모양의 리터럴로 바꾼다. `ko.ts` 와 `index.ts`(어댑터 시그니처) 는 바꾸지 않는다. `ko.ts` 가 엔진 데이터를 참조하므로 키 목록은 `characters-60.ts`(60 캐릭터 × sceneName·hook·chips(3)·desc·shadow, 패밀리 10, 일지 원리 12), `relation-types.ts`(유형 10 label·roles), `relation-copy.ts`(유형 10 × 섹션 5 의 category·title), `relationship.ts`(관계 종류 5·배지 3 의 name·hint), `to-section-headings.ts`(고정 섹션 5) 에서 본다.
- 캐릭터 카피 원칙(characters-60.ts 머리 주석): 해요체 → 각 언어의 같은 결, 단정 금지, 최상급·선천성 표현 배제, 장면명은 한 줄. `CharacterCard` 는 장면명 9자 초과면 글자 크기를 한 단계 내린다(`[...name].length <= 9`) — en 장면명은 그 분기를 염두에 두고 짧게.
- 완료 기준: `src/i18n/messages/no-hangul.test.ts` 의 `it.todo` 셋을 `it` 으로 바꾸고(`NAMESPACES` 에 셋 추가) 통과. 각 네임스페이스 테스트의 `expectParity` 통과. `/ja/reveal`·`/en/home` 에서 캐릭터 카드가 그 언어로.

## D2 — 국가·지역 이름

- 파일: `src/lib/countries.ts`, `src/lib/regions.ts` 와 그 테스트만. 사전 모양이 아니라 데이터 모듈 안의 `Record<Locale, …>` 이다(스펙 §2 예외).
- `countries.ts`: `COUNTRY_KO` 곁에 `COUNTRY_JA`·`COUNTRY_ZH`(248개국, 같은 키 집합 — 테스트로 잠근다), `countryLabel(code, locale)` 이 네 언어를 돌려주고(en 은 지금처럼 패키지 영어명), `listCountries()`·`filterCountries` 가 그 언어 이름으로도 검색된다.
- `regions.ts`: `label`(한국어) + `local`(현지 표기) 를 `label: Record<Locale, string>` 으로, `regionLabel(r, locale)` 이 네 언어.
- 완료 기준: 네 언어 키 일치 테스트(`COUNTRY_JA`·`COUNTRY_ZH` 가 `COUNTRY_KO` 와 같은 키 집합, 지역 `label` 네 언어)와 `countryLabel`·`regionLabel` 이 네 언어를 돌려주는 테스트 통과, `/ja/funnel` 출생지 단계에서 나라·지역이 일본어로. 두 파일은 `COUNTRY_KO`·한국어 지역 라벨을 계속 가지므로 잔존 검사의 영구 허용에 그대로 둔다.
