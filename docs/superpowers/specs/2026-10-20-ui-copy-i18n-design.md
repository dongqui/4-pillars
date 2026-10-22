# P3. UI 카피 추출·번역 (ko · ja · en · zh)

날짜: 2026-10-20 (브레인스토밍 2026-10-21)
상태: 설계 확정 대기. 로드맵 `2026-10-20-global-roadmap.md` 의 P3. P1(`2026-10-20-i18n-foundation-design.md`) 위에서 돌고, P2(출생지·타임존, main 머지 2026-10-21 `24feea0`)를 먼저 받는다.

## 목표

화면에 보이는 한국어 문구 전부를 P1 의 타입 사전으로 옮기고 ja·en·zh 를 채운다. `/ja` `/en` `/zh` 로 들어온 사람이 랜딩 → 퍼널 → 리빌 → 리포트 → 홈·지도·궁합·상담·흐름·결제·로그인을 끝까지 그 언어로 본다. 엔진이 돌려주는 표시명(천간·지지·오행·십성·60캐릭터·관계 문구)도 포함한다 — "하려면 다 한다".

## 비목표

- LLM 프롬프트·섹션 레지스트리의 지시문·예시·머리말·축 라벨 (P4). `src/app/api/{saju,matches,flows}/_lib/{prompt,sections}/`, `src/lib/consultations/{prompt,criteria,facts,terms}.ts`, `relation-copy.ts` 의 `angles`·`caution`, `relation-types.ts` 의 `lens` 는 한국어로 둔다. 단, 레지스트리 안에 있어도 **프롬프트에 실리지 않고 화면에만 그려지는** 문구(리포트 섹션 `heading`)는 P3 다 (§4).
- 법률 페이지 `(legal)` (P6, 관할별 내용이라 번역이 아니다), 메일 템플릿 (P6), 통화 표기 `formatWon`·`formatKrw`·`catalog.ts` 의 원화 (P5).
- 서비스명. ja·zh 는 "Project Saju" 임시 그대로 (P6).
- 엔진 타입 변경. `Stem`·`Branch`·`Element`·`TenGod`·`CharacterKey`·`RelationTypeId` 와 그 한글 리터럴은 **키**로 남는다. DB·API 와이어 값도 바뀌지 않는다.
- 번체·기타 언어. 사전 한 벌 추가로 끝나는 구조만 지킨다.

## 안티목표 (이러면 실패)

- 번역이 한국어보다 길고 과장된다. 영어가 "Unlock your destiny!" 투가 되거나 일본어 경어가 한 단계 올라가면 실패다.
- 사주 용어가 라우트마다 다르게 번역된다 (리포트는 "Day Master", 지도는 "Day Stem").
- 서버·클라이언트가 같은 값을 다른 문자열로 렌더해 하이드레이션이 깨진다 (`Intl`·`toLocaleString` 금지는 P1 그대로).
- ko 화면이 한 글자라도 달라진다. ko 사전 값은 지금 화면의 문구 그대로다 — 이 작업은 번역이지 카피 수정이 아니다.

## 1. 문체와 용어

### 문체

한국어 카피가 기준이다: 짧은 해요체, 한 호흡 문장, 설명은 한 줄 ("이름을 알려주세요", "보유한 이용권이 없어요", "여는 중이에요…"). 다른 언어는 이 결을 그대로 옮긴다.

| 언어 | 투 | 예 |
|---|---|---|
| ko | 해요체. 지금 그대로 | 이름을 알려주세요 |
| ja | です・ます. 경어를 올리지 않는다. 가타카나 외래어는 자연스러운 것만 | お名前を教えてください |
| en | 친근한 2인칭, 과장·느낌표 없음. 축약형(you're, don't) 허용 | What's your name? |
| zh | 간체, 您 대신 你. 짧게 | 告诉我你的名字 |

번역 원칙: 뜻이 아니라 **역할**을 옮긴다. 버튼은 동사구, 빈 상태는 상황 한 줄 + 다음 행동. 한국어의 "…해요" 어미를 기계적으로 "…です" 로 옮기지 않고 그 자리에서 일본어가 쓸 말을 쓴다. 길이는 한국어의 1.3배를 넘기지 않는다 (버튼·칩은 1.0배 목표, 칸이 좁다).

### 사주 용어표

`common` 사전 머리의 `terms` 객체로 둔다. 모든 라우트·엔진 네임스페이스가 용어를 쓸 때 이 값을 참조하거나 베낀다 — 두 번역이 생기면 테스트가 아니라 리뷰에서 잡아야 하므로 자리를 하나로 모은다. 아래가 초안이고 A 단계에서 확정한다.

| ko | ja | en | zh |
|---|---|---|---|
| 사주 | 四柱 | Four Pillars | 八字 |
| 원국 | 命式 | birth chart | 命盘 |
| 일간 | 日干 | Day Master | 日干 |
| 일주 · 연주 · 월주 · 시주 | 日柱 · 年柱 · 月柱 · 時柱 | Day · Year · Month · Hour Pillar | 日柱 · 年柱 · 月柱 · 时柱 |
| 천간 · 지지 | 天干 · 地支 | Heavenly Stems · Earthly Branches | 天干 · 地支 |
| 오행 | 五行 | Five Elements | 五行 |
| 목 · 화 · 토 · 금 · 수 | 木 · 火 · 土 · 金 · 水 | Wood · Fire · Earth · Metal · Water | 木 · 火 · 土 · 金 · 水 |
| 음 · 양 | 陰 · 陽 | Yin · Yang | 阴 · 阳 |
| 십성 | 通変星 | Ten Gods | 十神 |
| 비견 · 겁재 · 식신 · 상관 · 편재 · 정재 · 편관 · 정관 · 편인 · 정인 | 比肩 · 劫財 · 食神 · 傷官 · 偏財 · 正財 · 偏官 · 正官 · 偏印 · 印綬 | Friend · Rob Wealth · Eating God · Hurting Officer · Indirect Wealth · Direct Wealth · Seven Killings · Direct Officer · Indirect Resource · Direct Resource | 比肩 · 劫财 · 食神 · 伤官 · 偏财 · 正财 · 七杀 · 正官 · 偏印 · 正印 |
| 비겁 · 식상 · 재성 · 관성 · 인성 | 比劫 · 食傷 · 財星 · 官星 · 印星 | Companions · Output · Wealth · Power · Resource | 比劫 · 食伤 · 财星 · 官星 · 印星 |
| 대운 · 세운 | 大運 · 年運 | ten-year luck · yearly luck | 大运 · 流年 |
| 용신 | 用神 | Useful God | 用神 |
| 입춘 | 立春 | Start of Spring (Lichun) | 立春 |
| 양력 · 음력 · 윤달 | 新暦 · 旧暦 · 閏月 | Solar · Lunar · leap month | 阳历 · 农历 · 闰月 |
| 육합 · 충 | 六合 · 沖 | Six Harmony · Clash | 六合 · 冲 |
| 이용권 | チケット | ticket | 使用券 |
| 리포트 | レポート | Report | 报告 |
| 궁합 | 相性 | Compatibility | 合盘 |
| 관계 지도 | 関係マップ | Relationship Map | 关系图 |
| 고민상담 | お悩み相談 | Consultation | 咨询 |
| 한 해의 흐름 | 一年の流れ | The Year Ahead | 一年运势 |

용어표의 확정본은 `src/i18n/messages/common/*.ts` 의 `terms` 다(2026-10-22 사전 값으로 표를 갱신). en 의 "Saju" 는 제품·브랜드 맥락(배지·"My Saju")의 표기이고 `terms.saju` "Four Pillars" 는 학문 용어다 — 둘을 섞지 않는다.

간지 글자 자체(갑·을…, 자·축…)는 ko 만 한글이고 ja·en·zh 는 한자(甲·乙…, 子·丑…)다. en 에 로마자(Gap, Eul)를 붙이지 않는다 — 사주 서비스답게 한자가 글자이고, 뜻은 용어표의 영어로 풀어 준다. 이미 한자 글리프를 보여주는 자리(캐릭터 카드·원국 표)는 ko 외 언어에서 한글 읽기 줄만 빠진다.

## 2. 범위와 양

주석을 뺀 한글 문자열 줄 수다 (`rg '\p{Hangul}'` 에서 `//`·`*` 로 시작하는 줄 제외, 테스트 제외).

| 덩어리 | 내용 | 줄 | 파일 |
|---|---|---|---|
| A | common · 공용 컴포넌트(메뉴·문의·로딩·피커·캐릭터 카드·국가 콤보박스·타임존 셀렉트) · 랜딩 · 퍼널(P2 가 바꾼 출생지·검토 단계 포함) · 리빌 · 리포트(섹션 제목 포함) · 메타데이터 · 포맷터 교체 · 공용 lib 문구(`profiles/option.ts` 의 생년월일 라벨, `auth/display-name.ts` 폴백) | 약 500 | 70 |
| B1 | 지도 (`map`: 역할 라벨·관계 메모 40문장·구역 라벨 포함) | 약 280 | 26 |
| B2 | 궁합 (`match`, P2 가 바꾼 입력 폼 포함) · 상담 (`consult`) | 약 220 | 38 |
| B3 | 홈 · 흐름(`lib/flows/context.ts` 의 상황 라벨 포함) · 결제 · 로그인 | 약 270 | 46 |
| C | API 가 돌려주는 사용자용 오류 문구 (약 40종, 104곳) + 그것을 보여주는 클라이언트 + 오류가 아닌 와이어 문구(`support/store.ts` 의 문의 항목 제목) | 약 120 | 32 |
| D1 | 엔진 표시명: 천간·지지·오행·음양·십성·강약·용신 태그·육합충 묶음, 캐릭터 패밀리 10·장면 60·카드 카피 60×5·일지 원리 12·판정 근거 템플릿, 오행 프로필 문장, 관계 유형 라벨·역할·섹션 제목, 관계 종류(귀인·단짝…)·나이차 라벨 | 약 1,050 | 10 |
| D2 | 국가·지역 이름: `src/lib/countries.ts` 의 248개국 ja·zh 이름, `src/lib/regions.ts` 의 KR·JP·US·CN 지역 라벨 | 약 600 | 2 |

### P2 가 바꾼 파일

P2 는 main 에 머지됐다 (`24feea0`). 이 브랜치는 **A 를 시작하기 전에 main 을 받는다** (`sync_with_base_branch`). 그 뒤로는 P2 파일도 다른 파일과 같다 — 퍼널의 `BirthDateStep`·`BirthPlaceStep`·`ReviewStep`, `CountryCombobox`·`TimeZoneSelect` 는 A, 궁합의 `MatchForm`·`NewPersonForm` 은 B2, `profiles/_lib/handler.ts`·`saju/_lib/input.ts` 의 오류는 C 가 맡는다. 허용 목록에 P2 몫은 없다.

국가·지역 이름(D2)은 P2 가 "ja·zh 이름은 P3 가 붙인다" 고 파일에 적어 둔 것이다. 248×2 + 지역 169줄이라 세션 하나를 따로 둔다. 이름은 사전이 아니라 **데이터 모듈 옆**에 둔다 (`countries.ts` 의 `COUNTRY_KO` 곁에 `COUNTRY_JA`·`COUNTRY_ZH`, en 은 지금처럼 패키지 영어명; `regions.ts` 의 `label` 을 `Record<Locale, string>` 으로). 라우트 사전에 넣기엔 양이 크고, 콤보박스 검색이 그 언어 이름으로 매칭해야 해서 데이터와 같은 자리여야 한다. 네 언어 키 일치는 `countries.test.ts`·`regions.test.ts` 가 본다.

## 3. 사전 구조

### 네임스페이스

P1 의 규칙 "라우트 하나 = 네임스페이스 하나, 둘 이상이 쓰면 common" 에 두 줄을 보탠다 (내 결정).

- **공용 컴포넌트 하나 = 네임스페이스 하나.** `AppMenu`·`SupportDialog`·`LoadingScreen`·`PersonPicker`·`CharacterCard` 는 문구가 많아 common 에 넣으면 모든 클라이언트 번들이 그것을 다 싣는다. 컴포넌트 폴더 이름으로 네임스페이스를 둔다.
- **엔진 표시명은 엔진 단위 네임스페이스.** 라우트가 아니라 데이터 모듈을 따라간다.

| 네임스페이스 | 경로 `src/i18n/messages/…` | 담는 것 |
|---|---|---|
| `common` | `common/` | P1 것 + `terms` 용어표 + 네 라우트 이상이 쓰는 낱말(확인·취소·저장·삭제·로그인·이용권 n장) |
| `menu` `support` `loading` `picker` `characterCard` | `menu/` 등 | 각 공용 컴포넌트 |
| `landing` `funnel` `reveal` `report` `home` `map` `match` `consult` `flow` `checkout` `login` | 라우트 이름 | 그 라우트의 모든 문구 + `meta.title` |
| `api` | `api/` | 핸들러 오류 키 → 사용자 문구 |
| `saju` | `saju/` | 천간·지지·오행·음양·십성(10)·십성 그룹(5) 표시명, 오행 자연어 이름, 오행 프로필 문장 |
| `characters` | `characters/` | 패밀리 10(name·label), 일지 원리 12, 60 캐릭터(sceneName·hook·chips·desc·shadow), 판정 근거 템플릿 |
| `relations` | `relations/` | 관계 유형 10 의 label·roles 표시명, 유형×섹션(5×10) 의 category·title, 고정 섹션 제목 |

각 네임스페이스는 P1 common 과 같은 모양이다: `ko.ts` 는 `as const` 없이, `ja.ts`·`en.ts`·`zh.ts` 는 `export const ja: typeof ko = {…}`, `index.ts` 가 `messages`·`t(locale)` 를 내보낸다.

### 값의 모양

- 문자열, 또는 보간·복수형은 함수 `(n: number) => string`, `(name: string) => string`. 템플릿 리터럴로 조립하지 않는다 — 어순이 언어마다 다르다.
- 고정 개수 목록은 `readonly [string, string, string]` 처럼 튜플로 둬 네 언어가 같은 개수를 갖게 한다.
- 키는 화면 구역별로 중첩한다: `report.locked.cta`, `funnel.name.title`. 깊이는 셋까지.
- `null` 은 "이 언어에는 이 줄이 없다" 는 뜻으로만 쓴다 (캐릭터 카드의 한글 읽기 줄). 빈 문자열은 쓰지 않는다 — `emptyLeaves` 가 잡는다.

### 저장된 한국어 값과 표시

DB·API 에 한국어 문자열이 **값**으로 저장되는 자리가 있다. 바꾸지 않고 표시만 사전으로 돌린다.

- 궁합의 고정 역할(`RELATION_TYPES[type].roles` 의 "부모"·"자녀" 등): 클라이언트는 어느 언어에서도 한국어 정식 값을 보내고 저장하며, 화면은 유형과 **자리(0·1)** 로 `relations` 사전에서 표시명을 찾는다. 자유 역할(`custom`)은 사용자가 쓴 그대로다.
- 문의 사유 칩(`src/lib/support/types.ts` 의 "실수로 결제했어요" 등): 같은 방식. 값은 한국어, 표시는 `support` 사전에서 **같은 순서의 배열**로.
- 흐름의 상황 선택(`lib/flows/context.ts` 의 `value`/`label`): `value` 가 이미 코드라 `label` 만 `flow` 사전으로 간다.
- 캐릭터 키·간지·관계 유형 id 는 이미 코드다.

## 4. 읽는 방식과 패턴

- 서버 컴포넌트·페이지는 `params.locale`, 깊은 서버 컴포넌트는 `getLocale()`, 클라이언트는 `useLocale()`. 컨텍스트로 사전을 내리지 않는다 (P1).
- **표시 문자열을 만드는 순수 모듈**(`_lib/to-*.ts`, `_lib/*-headings.ts`, `lib/flows/context.ts` 의 `careerTitle` 같은 것)은 `locale` 을 첫 인자로 받고 사전을 직접 import 한다. 테스트는 `"ko"` 를 넘기고 `t("ko")` 값과 비교한다.
- 메타데이터: `export const metadata` 상수를 `generateMetadata({ params })` 로 바꾸고 `t(locale).meta.title` 을 읽는다. 제목 형식은 지금처럼 `"{페이지} · {serviceName}"` 이고 serviceName 은 `common` 에서 온다.
- 날짜·시각: 퍼널 `_lib/date.ts` 의 `formatDate`·`formatTime`·`formatCalendarLabel` 과 흐름 `_lib/to-confirm.ts` 의 `formatPeriod`·`formatRangeLabel` 을 P1 `src/i18n/format.ts` 로 돌린다. 퍼널의 점 구분 표기("2026. 03. 05.")는 버리고 언어별 자연 표기(`formatDate`)를 쓴다 (내 결정 — 한 서비스에 날짜 표기가 둘일 이유가 없다). `format.ts` 에 없는 모양(연·월만, 기간)은 `format.ts` 에 함수를 보태고 `format.test.ts` 를 늘린다. 라우트 안에 포맷 함수를 새로 두지 않는다.
- 라우트 밖 `src/lib` 에서 조립돼 여러 라우트가 쓰는 문구는 `common` 의 함수로 간다: `src/lib/profiles/option.ts` 의 `birthLabelOf`("시간 모름", `2026.03.05` 점 표기 — 상담·흐름·궁합·홈이 쓴다) 는 `locale` 을 받아 `format.ts` 와 `common` 사전으로 만들고, `src/lib/auth/display-name.ts` 의 폴백 "회원" 도 `common` 이다. A 가 맡는다.
- 접근성 문구(`aria-label`, `title`, `alt`)도 사전이다. 화면에 안 보여도 읽힌다.
- 개발 전용 목(`map/_data/mock-people.ts`)의 이름·메모는 ko 로 두고 허용 목록에 올린다 — 사용자에게 가지 않는다.

### API 오류 (C)

핸들러(`src/app/api/**/_lib/handler.ts`)는 요청 객체 없이 본문과 deps 만 받아 `{ status, body }` 를 돌려주고, `route.ts` 가 `NextResponse.json` 으로 감싼다. 화면은 `body.error` 를 그대로 보여준다. 언어는 `route.ts` 만 안다 (`localeFromHeaders(request.headers)`, 프록시가 `/api` 에 `x-locale` 을 얹는다).

그래서 핸들러는 **오류 키**를 돌려주고 라우트 층이 문구로 바꾼다.

- `api` 사전의 ko 가 키 집합이다: `ApiErrorKey = keyof typeof ko.errors`. 핸들러의 `body.error` 타입이 `ApiErrorKey` 가 되어, 사전에 없는 오류를 돌려주면 컴파일 에러다 (프롬프트로 부탁하지 않고 타입으로 막는다).
- 와이어 본문은 `{ error: string, code: ApiErrorKey, …나머지 }` 가 된다. `error` 는 그 언어의 사용자 문구, `code` 는 키. 지금 클라이언트가 `error === "limit"` 처럼 기계적으로 분기하는 세 값(`limit`·`unauthenticated`·`flow_v2_pending_busy`)은 `code` 로 분기하게 고친다.
- 변환 헬퍼는 `src/app/api/_lib/respond.ts` 하나다 (내 결정). `route.ts` 의 JSON 파싱 실패 같은 라우트 층 오류도 같은 헬퍼를 지난다.
- 핸들러 테스트는 `body.error` 를 키로 단정하게 바뀐다. 라우트 테스트가 한 곳에서 ko·en 문구를 확인한다.
- 보간이 있는 오류(`MapPeopleLimitError` 의 인원 수)는 사전 값이 함수다. 핸들러는 `{ error: "mapPeopleLimit", params: { max } }` 처럼 키와 인자를 따로 돌려주고 `respond.ts` 가 합친다.
- 상담 라우트 둘(`consultations/route.ts`, `[id]/messages/route.ts`)은 핸들러 분리 없이 라우트에서 바로 `Response.json({ error })` 를 만든다. 같은 `respond.ts` 를 라우트 층에서 쓴다.
- **오류가 아닌 와이어 문구**: `GET /api/support/options` 가 `src/lib/support/store.ts` 에서 "리포트"·"궁합"·`${year} 한 해의 흐름`·"삭제된 항목"·"제목 없는 상담" 같은 제목을 조립해 보낸다. 서버가 문구를 만들지 않고 `{ kind, year, title: string | null }` 처럼 **재료**를 보내고, `SupportDialog` 가 `support` 사전으로 조립한다. 같은 원칙이 이후 생기는 모든 API 에 적용된다: 와이어에는 코드와 재료, 문구는 화면에서.
- zod 스키마 안의 한국어 메시지(`relationInputSchema` 의 `fail(…)`, `roleText` 의 `.regex(…, "…")`)는 화면에 그대로 나가는 경우에만 옮긴다. 지금은 "입력을 확인해 주세요" 로 뭉개져 나가므로 그대로 둔다 — 빌더가 확인한다.

### 엔진 표시명 (D)

엔진은 한국어 키로 계속 돈다. 화면에 닿기 직전에 **어댑터**가 표시명을 바꾼다. 어댑터는 네임스페이스의 `index.ts` 가 내보내고, 프롬프트 쪽 호출자(`lib/consultations/facts.ts` 등)는 어댑터를 거치지 않는다 (P4).

- `saju`: `stemName(locale, stem)`, `branchName(locale, branch)`, `elementName(locale, el)`, `yinYangName`, `tenGodName`, `tenGodGroupName`, `strengthName`(신강·중화·신약), `tieName`(육합·삼합·충·형·해·파·원진), `ageGapName`(또래·터울·한 세대 차), 용신·희신 태그 함수, `elementProfileCopy(locale, verdict)` (지금 `src/lib/saju-core/element-profile.ts` 의 것을 옮긴다. 엔진의 원본은 ko 를 돌려주는 채로 두거나, 호출자가 전부 어댑터로 넘어가면 지운다 — 빌더 판단). 타입 리터럴이 곧 표시 문자열인 것들(`StrengthLevel`·`TieKind`·`AgeGap`·`RelationBadge`)은 리터럴을 키로 두고 어댑터만 거친다.
- `relations` 에는 `src/lib/saju-core/relationship.ts` 의 `RELATION_LABELS`(귀인·단짝·내 사람·오른팔 과 `hint`)와 `RelationBadge`(육합·충·동일일주) 표시명도 들어간다 — 궁합(`to-match-view.ts`)과 지도(`to-map-people.ts`)가 같이 쓰는 용어라 두 라우트 사전에 흩지 않는다.
- **리포트 섹션 제목**: `src/app/api/saju/_lib/sections/registry.ts` 의 `heading: { category, title }` 13개는 프롬프트에 실리지 않고 `SectionHeading`·`ReportBody` 가 그린다. `report` 사전에 `SectionKey → { category, title }` 맵을 두고, `derive.ts` 의 `sectionHeading()`·`paidSectionHeadings()` 가 `locale` 을 받아 사전을 읽는다. 레지스트리의 `heading` 은 그대로 두되(ko 사전이 그 값을 베낀다) 읽는 쪽만 바뀐다. A 가 맡는다 — 리포트의 일부다. `DecisionsSection` 이 그리는 `DECISION_AXES`·`WORK_AXES` 의 축 라벨은 프롬프트와 스키마에도 실리므로 P4 다. `/en/report` 의 그 두 섹션에 한국어 축 라벨이 남는 것을 P3 완료 상태로 받아들이고 로드맵의 P4 항목에 적는다.
- `characters`: `characterView(locale, character): Character` — `characterOf()` 가 돌려준 객체의 `family.name`·`family.label`·`scene.name`·`scene.principle`·`copy.*`·`internal.basis` 만 바꾼 같은 모양. 판정 근거 `basis` 는 `character.ts` 의 `characterBasis(stem, branch)` 템플릿을 사전 함수 `(parts) => string` 으로 옮긴다. 화면 호출자: `reveal/page.tsx`, 랜딩 `CharacterSection.tsx`, `home/_lib/to-home-entry.ts`·`HomeIdentity.tsx`, `map/_lib/to-map-people.ts`, `components/character-card/CharacterCard.tsx`. 카드의 `scene.name.length <= 9` 같은 글자 수 분기는 언어별로 깨지므로 바이트가 아니라 폭 기준으로 다시 잡거나 언어별 임계값을 사전에 둔다 (빌더 판단).
- `relations`: `relationLabel(locale, type)`, `roleLabels(locale, type): [string, string] | null`, `sectionCopy(locale, type, section): { category, title }`. `relation-copy.ts` 의 `category` 는 화면 라벨이면서 프롬프트 블록 헤더이기도 하다 — 프롬프트는 계속 `relation-copy.ts` 의 ko 를 읽고, 화면만 사전을 읽는다. `match/[id]/_lib/to-section-headings.ts` 의 고정 다섯 섹션 제목도 여기 둔다.
- 리포트 원국 표(`report/_lib/evidence.ts` → `ChartEvidence.tsx`)의 `ko` 읽기 줄과 `tenGod` 문자열, `"일간 · 我"` 는 `saju` 어댑터로 만든다. ko 외 언어에서는 한자 글리프 줄과 읽기 줄이 같아지므로 읽기 줄을 숨긴다.

**단계 사이의 스텁.** A 가 `saju`·`characters`·`relations` 의 모듈·어댑터 시그니처와 ko 값을 먼저 만든다. ja·en·zh 파일은 D 가 채울 때까지 `export const ja: typeof ko = ko;` 로 두고, 그 파일 머리에 "D 전까지 ko 폴백" 주석과 §6 의 "비-ko 사전에 한글 없음" 테스트에 `it.todo` 를 남긴다. 이렇게 해야 B 세션들이 어댑터를 호출하는 코드를 지금 쓰고, D 세션이 값만 채운다. D 완료 기준은 그 `it.todo` 가 `it` 으로 바뀌어 통과하는 것이다.

## 5. 순서와 세션 분할

```
main 받기 → A (이 세션)        →  B1 · B2 · B3 · D1 · D2 (병렬, 각자 워크트리)  →  C (이 세션)
            common·컴포넌트·랜딩·     지도 / 궁합+상담 / 홈+흐름+결제+로그인 /          API 오류·와이어 문구
            퍼널·리빌·리포트·스텁      엔진 표시명 / 국가·지역 이름
```

- **main 을 먼저 받는** 이유: P2 가 머지돼 있고 이 브랜치가 48 파일 뒤에 있다. 퍼널·궁합 폼·국가 데이터가 P2 모양이어야 옮길 수 있다.
- **A 가 먼저**인 이유: common 과 용어표, 네임스페이스 본보기, 잔존 검사 테스트, 어댑터 스텁을 굳혀야 병렬 세션이 같은 모양으로 쓴다. A 가 끝나면 이 브랜치(`claude/ui-copy-i18n-29ea8b`)에 커밋한다.
- **B·D 는 A 커밋에서 가지 친 워크트리 세션** 다섯이다. 각 세션은 자기 네임스페이스 폴더와 자기 라우트 폴더(D1 은 `src/i18n/messages/{saju,characters,relations}/` 와 `src/lib/saju-core/element-profile.ts`·`character.ts` 의 템플릿, D2 는 `src/lib/{countries,regions}.ts` 와 그 테스트)만 고친다. 공유 파일 규칙:
  - `common/*`, `src/i18n/format.ts`, `parity.ts`, 스텁의 ko 파일은 **고치지 않는다.** common 에 넣고 싶은 낱말이 생기면 자기 네임스페이스에 두고 브리프 회신에 "common 후보" 로 적는다. 통합 때 내가 옮긴다.
  - 잔존 검사의 허용 목록에서 자기 줄만 지운다.
  - 어댑터 시그니처(§4 D)는 바꾸지 않는다. D 가 값을 채우고 B 가 호출한다.
  - 각 세션은 lint·typecheck·test 통과 상태로 자기 브랜치에 커밋하고, 머지는 내가 이 브랜치로 한다.
- **C 가 B 뒤**인 이유: 오류를 보여주는 클라이언트 파일(`MatchForm`·`AddPersonModal`·`ChatRoom`·`use-payment`·`SupportDialog`)이 B 의 파일이다. 두 세션이 같은 파일을 만지지 않게 한다.
- 전체 머지(이 브랜치 → main)는 사용자에게 묻는다.

## 6. 테스트

- **키 일치·빈 값**: 네임스페이스마다 `<ns>.test.ts` 가 `keyTree`·`emptyLeaves` 로 네 언어를 본다. 열 번 반복되므로 `parity.ts` 에 `expectParity(messages)` 헬퍼를 더한다 (내 결정).
- **비-ko 사전에 한글 없음**: `src/i18n/messages/no-hangul.test.ts` 가 모든 네임스페이스의 ja·en·zh 리프를 훑어 `\p{Hangul}` 이 없는지 본다. 스텁 상태의 엔진 네임스페이스는 `it.todo`.
- **화면 코드에 한글 잔존 없음**: `src/i18n/no-hangul-in-ui.test.ts` 가 `src/app/[locale]`·`src/components`·`src/lib` 의 비테스트 파일을 읽어, 주석(`//`·`/* */`·JSDoc)을 벗긴 뒤 한글이 남으면 실패한다. `src/lib` 까지 보는 이유는 리뷰에서 `profiles/option.ts`·`auth/display-name.ts`·`support/store.ts`·`maps/store.ts` 처럼 라우트 밖에서 조립돼 화면에 나가는 문구가 넷이나 나왔기 때문이다 — 사람이 찾는 대신 테스트가 찾게 한다. 허용 목록은 폴더·파일 경로 리터럴 배열이다:
  - 영구: `(legal)/**`, `map/_data/mock-people.ts`, 픽스처(`*.fixture.ts`), 엔진 키 데이터 `src/lib/saju-core/**`(한글 리터럴이 타입·키다), P4 몫 `src/lib/consultations/**`·`src/lib/matches/relation-copy.ts`·`relation-types.ts`, 결제 `src/lib/payments/**`(P5, 문구는 "이용권 n장" 하나뿐이라 common 으로 뺀다), 서버 전용 `src/lib/{db,redis}.ts`·`auth/**`·`drafts/**`·`*/store.ts` 의 `throw new Error` 개발자 메시지. 단, 그 메시지를 `body.error` 로 흘리는 핸들러(`maps/_lib/handler.ts:61` 같은 곳)는 C 가 오류 키로 바꾼다.
  - 단계별: 각 세션이 자기 몫을 지운다. 완료 시점에는 영구 목록만 남아야 한다.
  - A 가 처음 이 테스트를 만들 때 지금 실패하는 파일을 전부 목록에 넣고 통과 상태로 커밋한다. 그래야 각 단계가 "목록에서 지우기" 로 자기 완료를 증명한다.
- **기존 컴포넌트 테스트** 약 134 곳이 한국어 문자열을 단정한다. `t("ko").…` 를 참조하도록 고치되 검사 의미는 유지한다 (문구가 아니라 "그 자리에 그 키의 문구가 있다" 를 본다). 한두 곳은 `"ja"` 로도 렌더해 사전이 실제로 바뀌는지 본다.
- **API**: 핸들러 테스트는 오류 키, 라우트 테스트는 ko·en 문구 하나씩.
- **브라우저**: dev 서버 `saju-dev`(포트 3021, `preview_start`)로 `/ja` `/en` `/zh` 에서 랜딩 → 퍼널 → 리빌 → 리포트 → 홈·지도·궁합·상담·흐름·결제·로그인 화면을 열어 그 언어로 보이는지 스크린샷으로 남긴다. 길이가 넘쳐 칸을 깨는 곳은 번역을 줄인다 (레이아웃을 늘리지 않는다).
- lint · typecheck · test · build 통과.

## 7. 빌더에게 맡기는 것

- 키 이름과 중첩. 화면 구역 이름을 따르되 컴포넌트 파일명을 그대로 베끼지 않는다.
- `format.ts` 에 보탤 함수의 정확한 집합.
- `respond.ts` 의 시그니처와 라우트 테스트의 모양.
- 캐릭터 카드·지도 구역 라벨처럼 글자 수에 레이아웃이 걸린 자리의 처리.
- B·D 세션 브리프의 세부 (파일 목록·금지 목록은 §5 를 그대로).
- 번역 자체. 용어표와 문체가 울타리이고, 그 안에서 자연스러운 문장은 번역하는 세션의 몫이다. 단, ko 값은 지금 화면의 문구 그대로 옮긴다.

## 알려진 트레이드오프

- 핸들러가 오류 키를 돌려주면서 와이어 본문에 `code` 가 추가된다. 호환은 유지된다(`error` 는 여전히 문자열) 지만 클라이언트의 기계 분기 세 곳을 같이 고쳐야 한다.
- 어댑터 스텁(`ja = ko`) 이 D1 완료 전까지 ja·en·zh 화면에 한국어 캐릭터 이름을 보여준다. 테스트의 `it.todo` 가 그 상태를 드러낸다. 로드맵 순서(P3 완료 뒤 P4)를 지키면 외부에 보일 일은 없다.
- 다섯 세션이 잔존 검사 허용 목록의 인접 줄을 지워 머지 충돌이 날 수 있다. 사소하고 내가 푼다.
- 국가·지역 이름(D2)은 사전 모양(`typeof ko`)이 아니라 데이터 모듈 안의 `Record<Locale, …>` 이다. 네임스페이스 규칙의 예외이고, 파일 주석에 이유를 적는다.
- `/en/report` 의 결정·일하는 방식 두 섹션에는 P4 전까지 한국어 축 라벨이 남는다.
- 저장된 한국어 값(역할·문의 사유)은 그대로다. ja 사용자가 고른 "親" 이 DB 에 "부모" 로 남는다. 프롬프트가 ko 로 돌기 때문에 P4 전까지는 오히려 맞다. P4 에서 프롬프트가 언어별이 되면 다시 본다.
