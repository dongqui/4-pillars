# P2 출생지·타임존 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 출생 입력에 IANA 타임존·경도를 더해 한국·일본 밖 출생의 시주가 맞게 나오고, 퍼널·궁합 폼에서 네 시장 사용자가 출생지를 고를 수 있게 한다.

**Architecture:** 타임존 → UTC 변환과 진태양시 보정을 `src/lib/saju-core/chart.ts` 안으로 들이고 만세력에는 보정을 끈 채 날짜·시각만 넘긴다(년·월·일주는 시계 날짜, 시주만 진태양시). `src/lib/regions.ts` 가 다섯 국가와 지역별 타임존·경도를 가지며, 프로필 행은 타임존·경도를 컬럼으로 풀어서 저장한다. UI 는 국가 → 지역(또는 타임존) 두 단계.

**Tech Stack:** Next.js 16, TypeScript, zod, vitest, `@fullstackfamily/manseryeok`(그대로), Node 내장 `Intl.DateTimeFormat`(서버 오프셋 계산).

**Spec:** `docs/superpowers/specs/2026-10-20-birthplace-timezone-design.md`

## Global Constraints

- 한글 주석·테스트명. 커밋은 `feat(scope): 한국어 한 줄` + `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>` 트레일러.
- 새 화면 문구는 한국어로 둔다(P3 가 번역). `toLocaleString`·`Intl` 로 **화면 문자열**을 만들지 않는다. 서버 오프셋 계산에 `Intl.DateTimeFormat` 을 쓰는 것은 허용.
- 마이그레이션은 파일 하나에 SQL 문장 하나, `ADD COLUMN IF NOT EXISTS`. 번호 0059·0060.
- 외부 tz 라이브러리 없음. 손으로 만든 오프셋 표 없음.
- 한국·일본(UTC+9, 서머타임 밖) 입력의 원국은 분 단위까지 지금과 같아야 한다 — 기존 테스트가 그대로 지나간다.
- Bash 샌드박스: 복합 git 명령·xargs·변수 인자 sed 거부. 경로는 리터럴. PowerShell 로 소스를 읽어 다시 쓰지 않는다(한글 깨짐).

## Review Focus

1. **DST 전환 순간의 시계 시각**(예: 1988-05-08 02:30 서울은 존재하지 않는 시각) — 던지지 말고 전환 전 오프셋으로 해석한다. Task 1 테스트.
2. **1900 년 초의 LMT 시기**(IANA 가 1908 이전 서울을 +08:27:52 로 둔다) — 분 단위로 반올림해 받아들인다. Task 1 테스트.
3. **지역 목록에서 빠진 regionId 가 저장된 옛 행** — 역산 실패 시 `birthPlace: null` 로 두고 서울로 센다(지금과 같다). Task 5 테스트.
4. **`OTHER` + 알 수 없는/옛 별칭 타임존**(`Asia/Calcutta`) — 해석 가능하면 정규 이름으로 받아들이고, 불가능하면 400. Task 4 테스트.
5. **궁합 폼에서 시간 모름으로 바꾸면** 국가 줄이 숨고 본문의 `birthPlace` 는 `null` 이다. Task 9 테스트.

---

### Task 1: 타임존 오프셋 · UTC 변환 헬퍼

**Files:**
- Create: `src/lib/saju-core/time-zone.ts`
- Test: `src/lib/saju-core/time-zone.test.ts`

**Interfaces:**
- Produces:
  - `offsetMinutes(timeZone: string, at: Date): number` — 그 순간 `timeZone` 의 UTC 오프셋(분, 동쪽 양수). `Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })` 의 `formatToParts` 에서 `timeZoneName` 조각(`"GMT+09:00"`, `"GMT-05:00"`, `"GMT"`, 초가 붙으면 `"GMT+08:27:52"`)을 파싱한다. 초는 분으로 반올림. 포맷터는 모듈 `Map` 에 타임존별로 캐시.
  - `zonedToUtc(civil: { year: number; month: number; day: number; hour: number; minute: number }, timeZone: string): Date` — 시계 시각 → UTC 순간. 알고리즘: `guess = Date.UTC(...)`; `o1 = offsetMinutes(tz, guess)`; `utc = guess − o1·60000`; `o2 = offsetMinutes(tz, utc)`; `o2 !== o1` 이면 `utc = guess − o2·60000`. (존재하지 않는 시각은 전환 전 오프셋 결과가 된다.)
  - `isValidTimeZone(timeZone: string): boolean` — `new Intl.DateTimeFormat(undefined, { timeZone })` 가 던지지 않으면 true.
  - `canonicalTimeZone(timeZone: string): string | null` — 유효하면 `resolvedOptions().timeZone`, 아니면 null.

- [ ] **Step 1: 실패하는 테스트 작성** — `src/lib/saju-core/time-zone.test.ts`

```ts
import { describe, expect, it } from "vitest";
import { canonicalTimeZone, isValidTimeZone, offsetMinutes, zonedToUtc } from "./time-zone";

describe("offsetMinutes", () => {
  it("서울 1990 년은 +540", () => {
    expect(offsetMinutes("Asia/Seoul", new Date(Date.UTC(1990, 4, 15)))).toBe(540);
  });
  it("서울 1988 년 7 월(서머타임)은 +600", () => {
    expect(offsetMinutes("Asia/Seoul", new Date(Date.UTC(1988, 6, 1)))).toBe(600);
  });
  it("서울 1955 년은 +510 (UTC+8:30)", () => {
    expect(offsetMinutes("Asia/Seoul", new Date(Date.UTC(1955, 6, 1)))).toBe(510);
  });
  it("서울 1905 년은 지방시 +508 (8:27:52 를 분으로 반올림)", () => {
    expect(offsetMinutes("Asia/Seoul", new Date(Date.UTC(1905, 0, 1)))).toBe(508);
  });
  it("뉴욕은 겨울 −300, 여름 −240", () => {
    expect(offsetMinutes("America/New_York", new Date(Date.UTC(2020, 0, 1)))).toBe(-300);
    expect(offsetMinutes("America/New_York", new Date(Date.UTC(2020, 6, 1)))).toBe(-240);
  });
  it("UTC 는 0", () => {
    expect(offsetMinutes("UTC", new Date(Date.UTC(2020, 0, 1)))).toBe(0);
  });
});

describe("zonedToUtc", () => {
  it("서울 1990-05-15 14:30 → 05:30Z", () => {
    expect(zonedToUtc({ year: 1990, month: 5, day: 15, hour: 14, minute: 30 }, "Asia/Seoul").toISOString())
      .toBe("1990-05-15T05:30:00.000Z");
  });
  it("뉴욕 2020-01-01 10:00 → 15:00Z", () => {
    expect(zonedToUtc({ year: 2020, month: 1, day: 1, hour: 10, minute: 0 }, "America/New_York").toISOString())
      .toBe("2020-01-01T15:00:00.000Z");
  });
  it("서머타임 전환으로 존재하지 않는 시각(서울 1988-05-08 02:30)은 전환 전 오프셋(+9)으로 읽는다", () => {
    expect(zonedToUtc({ year: 1988, month: 5, day: 8, hour: 2, minute: 30 }, "Asia/Seoul").toISOString())
      .toBe("1988-05-07T17:30:00.000Z");
  });
  it("알 수 없는 타임존은 던진다", () => {
    expect(() => zonedToUtc({ year: 2020, month: 1, day: 1, hour: 0, minute: 0 }, "Mars/Olympus")).toThrow();
  });
});

describe("isValidTimeZone / canonicalTimeZone", () => {
  it("정규 이름은 그대로", () => {
    expect(isValidTimeZone("Asia/Tokyo")).toBe(true);
    expect(canonicalTimeZone("Asia/Tokyo")).toBe("Asia/Tokyo");
  });
  it("옛 별칭은 정규 이름으로", () => {
    expect(canonicalTimeZone("Asia/Calcutta")).toBe("Asia/Kolkata");
  });
  it("모르는 이름은 false / null", () => {
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(canonicalTimeZone("Mars/Olympus")).toBeNull();
  });
});
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/lib/saju-core/time-zone.test.ts` → 모듈 없음으로 FAIL.
- [ ] **Step 3: `src/lib/saju-core/time-zone.ts` 구현** (Interfaces 의 네 함수. 파일 머리 주석에 "화면 문자열이 아니라 오프셋 숫자만 읽는다 — Intl 금지 원칙의 예외인 이유" 를 적는다.)
- [ ] **Step 4: 통과 확인** — 같은 명령 → PASS. `Asia/Calcutta` 정규화가 ICU 버전에 따라 `Asia/Calcutta` 로 남으면 그 테스트를 `toMatch(/^Asia\/(Kolkata|Calcutta)$/)` 로 바꾸고 이유를 주석에 적는다.
- [ ] **Step 5: 커밋** — `feat(saju-core): 타임존 오프셋·UTC 변환 헬퍼`

### Task 2: 엔진 — `timeZone` 입력, 보정을 우리 쪽에서

**Files:**
- Modify: `src/lib/saju-core/chart.ts` (BirthInput, buildPillars, Chart.solar 주석)
- Modify: `src/lib/saju-core/index.ts` (time-zone 헬퍼 export)
- Test: `src/lib/saju-core/chart.test.ts`

**Interfaces:**
- Consumes: Task 1 의 `zonedToUtc`.
- Produces:
  - `BirthInput.timeZone?: string` — `hour/minute` 가 이 타임존의 시계 시각. 없으면 `"Asia/Seoul"`.
  - `Chart.solar` 의 뜻: **KST 시계 날짜·시각**(시간 있을 때). 시간 없으면 입력 양력 날짜 + `hour: null`.
  - `index.ts` 가 `isValidTimeZone`, `canonicalTimeZone` 를 export.

`buildPillars` 규칙(시간 있을 때):
1. 음력이면 양력으로(지금 코드). 이 날짜가 **시계 날짜** `local`.
2. `instant = zonedToUtc(local + hour/minute, input.timeZone ?? "Asia/Seoul")`.
3. `kst = instant + 9h` → `solar` 필드.
4. `applyTimeCorrection ?? true` 이면 `corr = Math.round((135 − (input.longitude ?? 127)) × 4)`, `lmt = kst − corr분`, 시주 시각 = `lmt` 의 UTC 시·분. 아니면 시주 시각 = 입력 `hour/minute`.
5. `calculateSaju(local.year, local.month, local.day, 시주시, 시주분, { applyTimeCorrection: false })`.

시간 없을 때: 지금 코드 그대로(`calculateSaju(local…)` 시각 없이, `solar` 는 입력 날짜).

- [ ] **Step 1: 실패하는 테스트 추가** — `chart.test.ts` 에 `describe("타임존")`:

```ts
const male = "male" as const;
/** "KST 환산 후 경도 보정" 을 손으로 한 기대값: 보정 끈 채 LMT 시각을 넣는다 */
const expectHour = (y: number, m: number, d: number, h: number, min: number) =>
  buildChart({ year: y, month: m, day: d, hour: h, minute: min, gender: male, applyTimeCorrection: false }).hour?.korean;

it("timeZone 없는 입력은 Asia/Seoul 과 같다", () => {
  const a = buildChart({ year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: male });
  const b = buildChart({ year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: male, timeZone: "Asia/Seoul" });
  expect(b).toEqual(a);
});
it("도쿄 1990-05-15 14:30 (139.69): JST=KST 라 KST 입력 + 도쿄 경도와 같다", () => {
  const tokyo = buildChart({ year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: male, timeZone: "Asia/Tokyo", longitude: 139.69 });
  const kst = buildChart({ year: 1990, month: 5, day: 15, hour: 14, minute: 30, gender: male, longitude: 139.69 });
  expect(tokyo.hour?.korean).toBe(kst.hour?.korean);
  expect(tokyo.hour?.korean).toBe(expectHour(1990, 5, 15, 14, 49)); // 14:30 + 19분
});
it("상하이 2000-06-15 08:00 (121.47): KST 09:00 − 54분 = 08:06", () => {
  const c = buildChart({ year: 2000, month: 6, day: 15, hour: 8, minute: 0, gender: male, timeZone: "Asia/Shanghai", longitude: 121.47 });
  expect(c.hour?.korean).toBe(expectHour(2000, 6, 15, 8, 6));
  expect(c.solar).toEqual({ year: 2000, month: 6, day: 15, hour: 9, minute: 0 });
});
it("뉴욕 2020-01-01 10:00 EST (−74.01): KST 는 다음 날 00:00 이지만 일주는 현지 날짜, 시주는 10:04", () => {
  const c = buildChart({ year: 2020, month: 1, day: 1, hour: 10, minute: 0, gender: male, timeZone: "America/New_York", longitude: -74.01 });
  expect(c.day.korean).toBe(buildChart({ year: 2020, month: 1, day: 1, gender: male }).day.korean);
  expect(c.hour?.korean).toBe(expectHour(2020, 1, 1, 10, 4));
  expect(c.solar).toEqual({ year: 2020, month: 1, day: 2, hour: 0, minute: 0 });
});
it("뉴욕 2020-01-01 23:58 EST: 진태양시가 다음 날 00:02 여도 일주는 1 일", () => {
  const c = buildChart({ year: 2020, month: 1, day: 1, hour: 23, minute: 58, gender: male, timeZone: "America/New_York", longitude: -74.01 });
  expect(c.day.korean).toBe(buildChart({ year: 2020, month: 1, day: 1, gender: male }).day.korean);
  expect(c.hour?.korean).toBe(expectHour(2020, 1, 1, 0, 2));
});
it("서울 1988-07-01 10:00 은 서머타임이라 KST 09:00 으로 읽힌다 — 고정 +9 와 다르다", () => {
  const dst = buildChart({ year: 1988, month: 7, day: 1, hour: 10, minute: 0, gender: male, longitude: 126.98 });
  const fixed = buildChart({ year: 1988, month: 7, day: 1, hour: 10, minute: 0, gender: male, longitude: 126.98, timeZone: "Etc/GMT-9" });
  expect(dst.solar).toEqual({ year: 1988, month: 7, day: 1, hour: 9, minute: 0 });
  expect(dst.hour?.korean).toBe(expectHour(1988, 7, 1, 8, 28));
  expect(dst.hour?.korean).not.toBe(fixed.hour?.korean);
});
it("보정을 끄면 시계 시각이 그대로 시주다 (그 외 국가)", () => {
  const c = buildChart({ year: 2020, month: 3, day: 10, hour: 7, minute: 30, gender: male, timeZone: "Europe/London", applyTimeCorrection: false });
  expect(c.hour?.korean).toBe(expectHour(2020, 3, 10, 7, 30));
  expect(c.solar).toEqual({ year: 2020, month: 3, day: 10, hour: 16, minute: 30 });
});
it("시간이 없으면 타임존과 무관하게 입력 날짜로 센다", () => {
  const c = buildChart({ year: 2020, month: 1, day: 1, gender: male, timeZone: "America/New_York", longitude: -74.01 });
  expect(c.hour).toBeNull();
  expect(c.solar).toEqual({ year: 2020, month: 1, day: 1, hour: null, minute: 0 });
});
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/lib/saju-core/chart.test.ts` → 타임존 케이스 FAIL(기존 4개는 PASS).
- [ ] **Step 3: `chart.ts` 구현** — 위 규칙. `BirthInput.longitude` 주석을 "출생지 경도(기본 127). 시주 보정에만 쓴다" 로, `Chart.solar` 주석을 "KST 시계 날짜·시각 — 대운(luck.ts)이 KST 시계 JD 로 절기와 비교한다. 해외 출생은 입력 날짜와 다를 수 있다" 로 바꾼다. `index.ts` 에 `export { isValidTimeZone, canonicalTimeZone } from "./time-zone";` 추가.
- [ ] **Step 4: 통과 확인** — `npx vitest run src/lib/saju-core` → 전부 PASS (luck·sewun 등 기존 테스트 포함).
- [ ] **Step 5: 커밋** — `feat(saju-core): 출생 입력에 timeZone — 시계 날짜로 일주, 진태양시로 시주`

### Task 3: 지역 데이터 — 다섯 국가, 타임존·경도, 출생지 해석

**Files:**
- Modify: `src/lib/regions.ts`
- Test: `src/lib/regions.test.ts`

**Interfaces:**
- Produces:
  - `type Country = "KR" | "JP" | "US" | "CN" | "OTHER"`, `type RegionCountry = Exclude<Country, "OTHER">`, `const COUNTRIES: Country[]` (이 순서), `const REGION_COUNTRIES: RegionCountry[]`.
  - `interface Region { id: string; ko: string; native: string; lon: number; tz: string }` — 기존 `ja` 필드는 `native` 로 이름을 바꾼다. KR 행은 `native = ko` 값, `tz: "Asia/Seoul"`. JP 행은 `tz: "Asia/Tokyo"`.
  - `US_REGIONS`, `CN_REGIONS` (아래 표), `getRegions(country: RegionCountry)`, `findRegion(country: RegionCountry, id)`, `DEFAULT_REGION_ID: Record<RegionCountry, string>` = `{ KR: "seoul", JP: "tokyo", US: "ny", CN: "beijing" }`.
  - `type BirthPlaceInput = { country: RegionCountry; regionId: string } | { country: "OTHER"; timeZone: string }`.
  - `resolveBirthPlace(bp: BirthPlaceInput): { timeZone: string; longitude: number | null } | null` — 지역이면 `{ tz, lon }`, OTHER 면 `{ timeZone, longitude: null }`, 없는 지역이면 null.
  - `regionLabel(r: Region, locale: Locale): string` — `ko` 면 `r.ko`, 아니면 `r.native`.
  - `localeToCountry(locale: Locale): RegionCountry` — ko→KR, ja→JP, en→US, zh→CN.
  - `resolveLongitude` 는 **삭제**.

US 표(id = 주 약자 소문자, native = 영어 주 이름, 대표 도시 = 인구 최대 도시):

| id | ko | native | lon | tz |
|---|---|---|---|---|
| al | 앨라배마 | Alabama | -86.80 | America/Chicago |
| ak | 알래스카 | Alaska | -149.90 | America/Anchorage |
| az | 애리조나 | Arizona | -112.07 | America/Phoenix |
| ar | 아칸소 | Arkansas | -92.29 | America/Chicago |
| ca | 캘리포니아 | California | -118.24 | America/Los_Angeles |
| co | 콜로라도 | Colorado | -104.99 | America/Denver |
| ct | 코네티컷 | Connecticut | -73.19 | America/New_York |
| de | 델라웨어 | Delaware | -75.55 | America/New_York |
| dc | 워싱턴 D.C. | Washington, D.C. | -77.04 | America/New_York |
| fl | 플로리다 | Florida | -81.66 | America/New_York |
| ga | 조지아 | Georgia | -84.39 | America/New_York |
| hi | 하와이 | Hawaii | -157.86 | Pacific/Honolulu |
| id | 아이다호 | Idaho | -116.20 | America/Boise |
| il | 일리노이 | Illinois | -87.63 | America/Chicago |
| in | 인디애나 | Indiana | -86.16 | America/Indiana/Indianapolis |
| ia | 아이오와 | Iowa | -93.62 | America/Chicago |
| ks | 캔자스 | Kansas | -97.34 | America/Chicago |
| ky | 켄터키 | Kentucky | -85.76 | America/Kentucky/Louisville |
| la | 루이지애나 | Louisiana | -90.07 | America/Chicago |
| me | 메인 | Maine | -70.26 | America/New_York |
| md | 메릴랜드 | Maryland | -76.61 | America/New_York |
| ma | 매사추세츠 | Massachusetts | -71.06 | America/New_York |
| mi | 미시간 | Michigan | -83.05 | America/Detroit |
| mn | 미네소타 | Minnesota | -93.27 | America/Chicago |
| ms | 미시시피 | Mississippi | -90.18 | America/Chicago |
| mo | 미주리 | Missouri | -94.58 | America/Chicago |
| mt | 몬태나 | Montana | -108.50 | America/Denver |
| ne | 네브래스카 | Nebraska | -95.93 | America/Chicago |
| nv | 네바다 | Nevada | -115.14 | America/Los_Angeles |
| nh | 뉴햄프셔 | New Hampshire | -71.46 | America/New_York |
| nj | 뉴저지 | New Jersey | -74.17 | America/New_York |
| nm | 뉴멕시코 | New Mexico | -106.65 | America/Denver |
| ny | 뉴욕 | New York | -74.01 | America/New_York |
| nc | 노스캐롤라이나 | North Carolina | -80.84 | America/New_York |
| nd | 노스다코타 | North Dakota | -96.79 | America/Chicago |
| oh | 오하이오 | Ohio | -82.99 | America/New_York |
| ok | 오클라호마 | Oklahoma | -97.52 | America/Chicago |
| or | 오리건 | Oregon | -122.68 | America/Los_Angeles |
| pa | 펜실베이니아 | Pennsylvania | -75.17 | America/New_York |
| ri | 로드아일랜드 | Rhode Island | -71.41 | America/New_York |
| sc | 사우스캐롤라이나 | South Carolina | -79.93 | America/New_York |
| sd | 사우스다코타 | South Dakota | -96.73 | America/Chicago |
| tn | 테네시 | Tennessee | -86.78 | America/Chicago |
| tx | 텍사스 | Texas | -95.37 | America/Chicago |
| ut | 유타 | Utah | -111.89 | America/Denver |
| vt | 버몬트 | Vermont | -73.21 | America/New_York |
| va | 버지니아 | Virginia | -75.98 | America/New_York |
| wa | 워싱턴 | Washington | -122.33 | America/Los_Angeles |
| wv | 웨스트버지니아 | West Virginia | -81.63 | America/New_York |
| wi | 위스콘신 | Wisconsin | -87.91 | America/Chicago |
| wy | 와이오밍 | Wyoming | -104.82 | America/Denver |

CN 표(id = 병음, native = 간체, 대표 경도 = 성도. 본토는 전부 `Asia/Shanghai`):

| id | ko | native | lon | tz |
|---|---|---|---|---|
| beijing | 베이징 | 北京 | 116.41 | Asia/Shanghai |
| tianjin | 톈진 | 天津 | 117.20 | Asia/Shanghai |
| shanghai | 상하이 | 上海 | 121.47 | Asia/Shanghai |
| chongqing | 충칭 | 重庆 | 106.55 | Asia/Shanghai |
| hebei | 허베이 | 河北 | 114.51 | Asia/Shanghai |
| shanxi | 산시(山西) | 山西 | 112.55 | Asia/Shanghai |
| liaoning | 랴오닝 | 辽宁 | 123.43 | Asia/Shanghai |
| jilin | 지린 | 吉林 | 125.32 | Asia/Shanghai |
| heilongjiang | 헤이룽장 | 黑龙江 | 126.53 | Asia/Shanghai |
| jiangsu | 장쑤 | 江苏 | 118.80 | Asia/Shanghai |
| zhejiang | 저장 | 浙江 | 120.15 | Asia/Shanghai |
| anhui | 안후이 | 安徽 | 117.23 | Asia/Shanghai |
| fujian | 푸젠 | 福建 | 119.30 | Asia/Shanghai |
| jiangxi | 장시 | 江西 | 115.86 | Asia/Shanghai |
| shandong | 산둥 | 山东 | 117.00 | Asia/Shanghai |
| henan | 허난 | 河南 | 113.63 | Asia/Shanghai |
| hubei | 후베이 | 湖北 | 114.31 | Asia/Shanghai |
| hunan | 후난 | 湖南 | 112.94 | Asia/Shanghai |
| guangdong | 광둥 | 广东 | 113.26 | Asia/Shanghai |
| hainan | 하이난 | 海南 | 110.33 | Asia/Shanghai |
| sichuan | 쓰촨 | 四川 | 104.07 | Asia/Shanghai |
| guizhou | 구이저우 | 贵州 | 106.63 | Asia/Shanghai |
| yunnan | 윈난 | 云南 | 102.83 | Asia/Shanghai |
| shaanxi | 산시(陕西) | 陕西 | 108.94 | Asia/Shanghai |
| gansu | 간쑤 | 甘肃 | 103.83 | Asia/Shanghai |
| qinghai | 칭하이 | 青海 | 101.78 | Asia/Shanghai |
| neimenggu | 네이멍구 | 内蒙古 | 111.75 | Asia/Shanghai |
| guangxi | 광시 | 广西 | 108.37 | Asia/Shanghai |
| xizang | 시짱(티베트) | 西藏 | 91.11 | Asia/Shanghai |
| ningxia | 닝샤 | 宁夏 | 106.23 | Asia/Shanghai |
| xinjiang | 신장 | 新疆 | 87.62 | Asia/Shanghai |
| hongkong | 홍콩 | 香港 | 114.17 | Asia/Hong_Kong |
| macau | 마카오 | 澳门 | 113.54 | Asia/Macau |

- [ ] **Step 1: 테스트 수정** — `regions.test.ts` 를 새 인터페이스로 다시 쓴다:

```ts
it("KR 17 · JP 47 · US 51 · CN 33", …);                       // getRegions 네 국가 길이
it("id 는 국가 내에서 유일하다", …);                           // REGION_COUNTRIES 전부
it("모든 지역의 tz 가 유효한 IANA 이름이다", …);               // isValidTimeZone(r.tz) — saju-core 에서 import
it("기본 지역 id 가 실제로 존재한다", …);                      // 네 국가
it("resolveBirthPlace: 지역이면 그 타임존·경도", () => {
  expect(resolveBirthPlace({ country: "JP", regionId: "tokyo" })).toEqual({ timeZone: "Asia/Tokyo", longitude: 139.69 });
  expect(resolveBirthPlace({ country: "US", regionId: "ny" })).toEqual({ timeZone: "America/New_York", longitude: -74.01 });
});
it("resolveBirthPlace: 그 외는 타임존만, 경도 null", () => {
  expect(resolveBirthPlace({ country: "OTHER", timeZone: "Europe/London" })).toEqual({ timeZone: "Europe/London", longitude: null });
});
it("resolveBirthPlace: 없는 지역은 null", () => {
  expect(resolveBirthPlace({ country: "KR", regionId: "atlantis" })).toBeNull();
});
it("regionLabel: ko 는 한국어, 나머지는 현지 표기", () => {
  const ny = findRegion("US", "ny")!;
  expect(regionLabel(ny, "ko")).toBe("뉴욕");
  expect(regionLabel(ny, "en")).toBe("New York");
  expect(regionLabel(ny, "ja")).toBe("New York");
});
it("localeToCountry: ko→KR, ja→JP, en→US, zh→CN", …);
```

- [ ] **Step 2: 실패 확인** — `npx vitest run src/lib/regions.test.ts` → FAIL.
- [ ] **Step 3: `regions.ts` 구현** — 표를 그대로 옮긴다. KR·JP 기존 행의 `ja` → `native`, `tz` 추가. `localeToCountry` 주석에서 "P2 전까지 임시" 문구를 지운다.
- [ ] **Step 4: 통과 확인** — PASS. `npm run typecheck` 는 아직 깨진다(호출처는 Task 5~9 에서 고친다) — 여기서는 regions 테스트만 본다.
- [ ] **Step 5: 커밋** — `feat(regions): 미국·중국 지역, 지역별 타임존, 출생지 해석`

### Task 4: 입력 스키마 — 두 모양의 `birthPlace`

**Files:**
- Modify: `src/lib/profiles/input.ts`
- Test: `src/lib/profiles/input.test.ts` (없으면 생성)

**Interfaces:**
- Consumes: Task 2 `canonicalTimeZone`, Task 3 `findRegion`, `REGION_COUNTRIES`.
- Produces: `createProfileSchema.birthPlace` = `z.discriminatedUnion("country", [지역 모양, OTHER 모양]).nullable().default(null)`. 지역 모양은 `superRefine` 으로 `findRegion` 존재 검사. OTHER 의 `timeZone` 은 `transform` 으로 `canonicalTimeZone` 결과(없으면 issue). `CreateProfileBody["birthPlace"]` 의 타입이 Task 3 의 `BirthPlaceInput | null` 과 호환돼야 한다(`z.infer` 결과를 `BirthPlaceInput | null` 에 대입하는 타입 테스트 한 줄).

- [ ] **Step 1: 실패하는 테스트**

```ts
const base = { name: "홍길동", gender: "male", birth: { year: 1990, month: 5, day: 15 }, time: { hour: 14, minute: 30 } };
it("지역 모양을 받는다", …);               // { country: "US", regionId: "ny" } → 그대로
it("없는 지역은 거부", …);                 // { country: "KR", regionId: "atlantis" } → success false
it("그 외는 타임존을 정규 이름으로 받는다", …); // { country: "OTHER", timeZone: "Asia/Calcutta" } → "Asia/Kolkata" (Task 1 Step 4 와 같은 완화 허용)
it("해석할 수 없는 타임존은 거부", …);      // "Mars/Olympus" → success false
it("null 과 생략을 받는다", …);            // 생략 → null
```

- [ ] **Step 2: 실패 확인** → FAIL.
- [ ] **Step 3: 구현.** 스키마 주석에 "OTHER 는 경도 없음 = 보정 없음" 을 적는다.
- [ ] **Step 4: 통과 확인** — `npx vitest run src/lib/profiles/input.test.ts src/lib/drafts` → PASS (드래프트 테스트의 `{country:"KR", regionId:"seoul"}` 픽스처는 그대로 통과해야 한다).
- [ ] **Step 5: 커밋** — `feat(profiles): birthPlace 스키마 — 지역 또는 OTHER+타임존`

### Task 5: 저장 — 타임존·경도 컬럼, 옛 행 역산

**Files:**
- Create: `migrations/0059_profiles_birth_time_zone.sql`, `migrations/0060_profiles_birth_longitude.sql`
- Modify: `src/lib/profiles/store.ts` (ProfileRow, CreateProfileInput, toProfileRow, createProfile INSERT)
- Test: `src/lib/profiles/store.test.ts`

**Interfaces:**
- Consumes: Task 3 `BirthPlaceInput`, `resolveBirthPlace`.
- Produces:
  - `interface StoredBirthPlace { country: string; regionId: string | null; timeZone: string; longitude: number | null }`; `ProfileRow.birthPlace: StoredBirthPlace | null`.
  - `CreateProfileInput = Omit<ProfileRow, "id" | "createdAt" | "isUnlocked" | "deletedAt" | "birthPlace"> & { birthPlace: BirthPlaceInput | null }`.
  - `toProfileRow`: `birth_time_zone` 가 문자열이면 `{ country, regionId, timeZone, longitude: birth_longitude ?? null }`; 아니면 `country/region_id` 로 `resolveBirthPlace` 역산; 역산 실패·둘 다 없음 → `null`.
  - `createProfile`: `resolveBirthPlace(input.birthPlace)` 로 `birth_time_zone`·`birth_longitude` 를 같이 INSERT. 해석 실패면 `throw new Error("createProfile: 알 수 없는 출생지")`.

마이그레이션 본문(주석 포함):

```sql
-- 0059: 출생지의 IANA 타임존. NULL 이면 P2 이전 행 — 읽을 때 birth_country/birth_region_id 로 역산한다 (src/lib/profiles/store.ts toProfileRow).
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS birth_time_zone text;
```

```sql
-- 0060: 출생지 경도(동경 양수). NULL 이면 보정 없음(그 외 국가) 또는 P2 이전 행.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS birth_longitude double precision;
```

- [ ] **Step 1: 테스트 추가·수정** — `store.test.ts`:
  - `dbRow` 픽스처에 `birth_time_zone: "Asia/Seoul", birth_longitude: 126.98` 추가, "접는다" 기대값의 `birthPlace` 를 `{ country: "KR", regionId: "seoul", timeZone: "Asia/Seoul", longitude: 126.98 }` 로.
  - `it("타임존 컬럼이 없는 옛 행은 country/region_id 로 역산한다")` — `birth_time_zone: null, birth_longitude: null, birth_country: "JP", birth_region_id: "tokyo"` → `{ …, timeZone: "Asia/Tokyo", longitude: 139.69 }`.
  - `it("역산할 수 없는 옛 행(빠진 regionId)은 birthPlace null")` — `birth_country: "JP", birth_region_id: "gone", birth_time_zone: null` → null.
  - `it("OTHER 행은 regionId·longitude 가 null")` — `birth_country: "OTHER", birth_region_id: null, birth_time_zone: "Europe/London", birth_longitude: null` → `{ country: "OTHER", regionId: null, timeZone: "Europe/London", longitude: null }`.
  - createProfile 테스트의 INSERT 파라미터 검증에 `"Asia/Seoul"`, `126.98` 이 들어가는지 추가; OTHER 입력이면 경도 `null`.
- [ ] **Step 2: 실패 확인** → FAIL.
- [ ] **Step 3: 마이그레이션 두 파일 + `store.ts` 구현.** ProfileRow.birthPlace 의 기존 주석("saju-core 기본값 127…")을 "null 은 P2 이전에 출생지를 건너뛴 행 — 엔진이 서울로 센다" 로 바꾼다.
- [ ] **Step 4: 통과 확인** — `npx vitest run src/lib/profiles src/lib/drafts src/app/api/profiles` → PASS. `npm run db:migrate` 로 개발 DB 에 적용(추가형이라 다른 워크트리를 깨지 않는다).
- [ ] **Step 5: 커밋** — `feat(profiles): birth_time_zone·birth_longitude 컬럼, 옛 행은 지역으로 역산`

### Task 6: 저장된 프로필 → 엔진 입력

**Files:**
- Modify: `src/lib/profiles/to-birth-input.ts`
- Test: `src/lib/profiles/to-birth-input.test.ts`

**Interfaces:**
- Consumes: Task 5 `StoredBirthPlace`, Task 2 `BirthInput.timeZone`.
- Produces: `toBirthInput(profile)` 가 `timeZone: birthPlace?.timeZone`(null 이면 undefined), `longitude: birthPlace?.longitude ?? undefined`, `applyTimeCorrection: profile.trueSolar && birthPlace?.longitude != null` 을 넘긴다. `toCountry` 헬퍼와 `regions` import 삭제.

- [ ] **Step 1: 테스트 수정** — `base.birthPlace` 를 `{ country: "KR", regionId: "busan", timeZone: "Asia/Seoul", longitude: 129.08 }` 로. 추가:
  - `it("타임존과 경도를 그대로 넘긴다")` → `timeZone: "Asia/Seoul", longitude: 129.08, applyTimeCorrection: true`.
  - `it("그 외 국가(경도 null)는 타임존만 넘기고 보정을 끈다")` → `{ country: "OTHER", regionId: null, timeZone: "Europe/London", longitude: null }` → `timeZone "Europe/London"`, `longitude undefined`, `applyTimeCorrection false`.
  - `it("P2 이전의 null 출생지는 타임존·경도를 안 넘긴다 (엔진이 서울로 센다)")` → 둘 다 undefined, `applyTimeCorrection false`.
  - 기존 "서울 경도로…" 주석·테스트는 위 셋으로 대체.
- [ ] **Step 2: 실패 확인** → FAIL. **Step 3: 구현.** **Step 4: PASS 확인** (`npx vitest run src/lib/profiles`).
- [ ] **Step 5: 커밋** — `feat(profiles): toBirthInput 이 저장된 타임존·경도를 엔진에 넘긴다`

### Task 7: 퍼널 — 국가 → 지역/타임존 UI, 음력 표기, 죽은 코드 정리

**Files:**
- Create: `src/components/TimeZoneSelect.tsx`
- Create: `src/components/CountrySelect.tsx`
- Modify: `src/app/[locale]/funnel/_context/FunnelContext.tsx` (birthPlace 타입)
- Modify: `src/app/[locale]/funnel/_components/steps/BirthPlaceStep.tsx`
- Modify: `src/app/[locale]/funnel/_components/steps/ReviewStep.tsx`
- Modify: `src/app/[locale]/funnel/_components/steps/BirthDateStep.tsx` (음력 문구)
- Modify: `src/app/[locale]/funnel/_lib/toProfileBody.ts` (+ 테스트)
- Delete: `src/app/[locale]/funnel/_lib/toBirthInput.ts`, `src/app/[locale]/funnel/_lib/toBirthInput.test.ts`
- Test: `src/app/[locale]/funnel/_lib/toProfileBody.test.ts`

**Interfaces:**
- Consumes: Task 3 `Country`, `COUNTRIES`, `RegionCountry`, `BirthPlaceInput`, `getRegions`, `findRegion`, `DEFAULT_REGION_ID`, `localeToCountry`, `regionLabel`.
- Produces:
  - `FunnelData.birthPlace: BirthPlaceInput | null`.
  - `CountrySelect({ value: Country; onChange: (c: Country) => void; className? })` — `SegmentedControl<Country>` 로 다섯 옵션 라벨 `한국 · 일본 · 미국 · 중국 · 그 외`.
  - `TimeZoneSelect({ value: string; onChange: (tz: string) => void; id?: string; className? })` — `<select>`; 옵션은 `Intl.supportedValuesOf("timeZone")`(브라우저). `value` 가 목록에 없으면 맨 위에 그 값을 옵션으로 하나 더 보인다(옛 별칭 대비). "use client".
  - `browserTimeZone(): string` (`TimeZoneSelect.tsx` 에서 export) — `Intl.DateTimeFormat().resolvedOptions().timeZone`, 실패하면 `"UTC"`.

BirthPlaceStep 동작:
- 마운트 시 `birthPlace` 가 null 이면 `{ country: localeToCountry(locale), regionId: DEFAULT_REGION_ID[…] }` 프리셋(지금과 같은 1회 effect).
- `CountrySelect` 로 국가를 바꾸면: 지역 국가 → `{ country, regionId: DEFAULT_REGION_ID[country] }`; OTHER → `{ country: "OTHER", timeZone: browserTimeZone() }`.
- 지역 국가면 검색창 + 목록(지금 UI, 라벨은 `regionLabel`). OTHER 면 `TimeZoneSelect`.
- "잘 모르겠어요" 버튼(지역 국가에서만): `{ country, regionId: DEFAULT_REGION_ID[country] }` 로 두고 `aria-pressed` 는 현재 regionId 가 기본값일 때 true. 기존 "출생지를 몰라요"(null) 버튼은 제거.
- 부제: "출생지 시간대와 경도로 시(時)를 보정해요."

ReviewStep: `bp.country === "OTHER"` 면 `bp.timeZone`, 아니면 `regionLabel(findRegion(...), locale)`, 못 찾으면 `"출생지 모름"`.

BirthDateStep: `data.calendar === "lunar"` 일 때 SegmentedControl 아래에 `<p className="mb-4 text-xs text-slate-500">음력은 한국 음력 기준이에요. 중국 음력과 드물게 하루 다를 수 있어요.</p>`.

- [ ] **Step 1: 테스트** — `toProfileBody.test.ts` 에 `it("OTHER 출생지는 타임존을 그대로 싣는다")`, `it("지역 출생지는 country·regionId 만 싣는다")`. `toBirthInput.test.ts` 삭제.
- [ ] **Step 2: 실패 확인** — `npx vitest run "src/app/[locale]/funnel"` → FAIL(타입).
- [ ] **Step 3: 구현** — 위 파일들. `toProfileBody` 는 `birthPlace: data.birthPlace` 그대로 전달.
- [ ] **Step 4: 통과 확인** — `npx vitest run "src/app/[locale]/funnel"` PASS, `npm run typecheck` 에서 funnel 아래 오류 없음.
- [ ] **Step 5: 브라우저 확인** — `preview_start` `saju-dev`, `/ja/funnel` 에서 출생지 단계: 일본이 선택돼 있고 "잘 모르겠어요" → 도쿄. `/en/funnel` 에서 미국 → 뉴욕 기본, "그 외" → 타임존 select. 콘솔 오류 없음. 스크린샷 하나.
- [ ] **Step 6: 커밋** — `feat(funnel): 출생지 단계 국가→지역/타임존, 음력 기준 표기, 죽은 toBirthInput 삭제`

### Task 8: `/api/saju` 입력에 `timeZone`

**Files:**
- Modify: `src/app/api/saju/_lib/input.ts`
- Test: `src/app/api/saju/_lib/input.test.ts`

**Interfaces:** Consumes Task 2 `isValidTimeZone`. Produces: `raw.timeZone` 이 문자열이고 유효하면 `input.timeZone`; 문자열인데 무효면 이 파일의 기존 오류 방식으로 `"timeZone"` 필드 오류; 없으면 undefined.

- [ ] **Step 1: 테스트** — `it("timeZone 을 통과시킨다")`, `it("무효한 timeZone 은 거부")`, `it("timeZone 미입력은 undefined")`.
- [ ] **Step 2: FAIL 확인. Step 3: 구현. Step 4: PASS 확인** (`npx vitest run src/app/api/saju`).
- [ ] **Step 5: 커밋** — `feat(api): /api/saju 가 timeZone 을 받는다`

### Task 9: 궁합 "새로 입력" 폼 — 국가 한 줄

**Files:**
- Modify: `src/app/[locale]/match/_lib/to-counterpart.ts` (Draft, emptyDraft, toCounterpart)
- Modify: `src/app/[locale]/match/_components/NewPersonForm.tsx`
- Modify: `src/app/[locale]/match/_components/MatchForm.tsx` (draft 초기값)
- Test: `src/app/[locale]/match/_lib/to-counterpart.test.ts`

**Interfaces:**
- Consumes: Task 3 `Country`, `DEFAULT_REGION_ID`, `localeToCountry`; Task 7 `CountrySelect`, `TimeZoneSelect`, `browserTimeZone`.
- Produces: `Draft.country: Country`, `Draft.timeZone: string`. `emptyDraft` 는 `country: "KR", timeZone: "UTC"`. `MatchForm` 이 폼을 열 때 `{ ...emptyDraft, saved, country: localeToCountry(locale), timeZone: browserTimeZone() }`. `toCounterpart`: `timeKnown` 이면 `birthPlace = country === "OTHER" ? { country: "OTHER", timeZone } : { country, regionId: DEFAULT_REGION_ID[country] }`, 아니면 `null`.

NewPersonForm: 시각 줄 아래, `draft.timeKnown` 일 때만 `GROUP_LABEL` "태어난 나라" + `CountrySelect`; `country === "OTHER"` 면 그 아래 `TimeZoneSelect`. 힌트 한 줄: "시간대로 시(時)를 보정해요. 지역까지 고르려면 퍼널에서 입력해 주세요."

- [ ] **Step 1: 테스트** — 기존 "완전한 입력" 기대값의 `birthPlace` 를 `{ country: "KR", regionId: "seoul" }` 로. 추가: `it("미국이면 뉴욕 대표 지역")`, `it("그 외면 타임존")`, `it("시간 모름이면 birthPlace null")`.
- [ ] **Step 2: FAIL. Step 3: 구현. Step 4: PASS** (`npx vitest run "src/app/[locale]/match"`), `npm run typecheck` 통과.
- [ ] **Step 5: 브라우저 확인** — `/en/match` 새로 입력 폼에 국가 줄이 보이고 "그 외" 에서 select 가 나온다. 시간 모름을 켜면 줄이 사라진다.
- [ ] **Step 6: 커밋** — `feat(match): 새로 입력 폼에 태어난 나라 — 대표 지역으로 저장`

### Task 10: 문서 — backlog 7 갱신, 후속 항목, 로드맵

**Files:**
- Modify: `docs/issues/backlog.md` (7번 본문 교체, 새 항목 추가)
- Modify: `docs/superpowers/specs/2026-10-20-global-roadmap.md` (P2 행)

- [ ] **Step 1: backlog 7번** 을 다음 취지로 다시 쓴다: "P2(2026-10-20) 로 해소. 프로필이 `birth_time_zone`·`birth_longitude` 를 직접 들고, 퍼널은 시간을 알면 출생지를 반드시 보낸다(잘 모르겠어요 = 국가 대표 지역). 남은 것: P2 이전에 출생지 없이 저장된 행(`birth_time_zone IS NULL AND birth_country IS NULL`)은 서울로 센다." `getLocale()` 고정·`src/app/funnel/_lib/locale.ts` 문구를 지운다.
- [ ] **Step 2: 새 항목** "원국이 바뀐 프로필의 저장 산출물" — 스펙 §1 의 내용(서머타임·UTC+8:30 시기 출생의 `flows`·`matches`·상담 본문이 옛 원국) 과 영향 행 수를 세는 쿼리:

```sql
SELECT count(*) FROM profiles
WHERE time_known AND deleted_at IS NULL
  AND (birth_time_zone IS NULL OR birth_time_zone IN ('Asia/Seoul', 'Asia/Tokyo'))
  AND ((birth_year BETWEEN 1948 AND 1961) OR (birth_year BETWEEN 1987 AND 1988));
```

- [ ] **Step 3: 로드맵 P2 행** 의 스펙 칸을 `2026-10-20-birthplace-timezone-design.md` 로, 내용 칸의 "현지 시각 → KST 민간시각 변환 뒤 기존 경도 보정" 을 "시계 날짜로 일주, 진태양시로 시주(보정은 saju-core 에서)" 로.
- [ ] **Step 4: 커밋** — `docs: backlog 7번 해소 표시, 원국 변경 후속 항목, 로드맵 P2 스펙 링크`

### Task 12: 국가 데이터 — `countries-and-timezones` + 한국어 국가명 (2026-10-20 추가, 사용자 결정: 전 세계 국가 콤보박스)

**Files:** Create `src/lib/countries.ts`, `src/lib/countries.test.ts`. `package.json` 에 `countries-and-timezones@^3.11`.

**Interfaces (Produces):**
- `isCountryCode(v: string): boolean` — 패키지가 아는 ISO alpha-2.
- `countryTimeZones(code: string): string[]` — 패키지의 목록 그대로(알파벳순). 모르는 코드면 `[]`.
- `defaultTimeZone(code: string): string | null` — 다중 타임존 국가는 `DEFAULT_ZONE` 표(RU→Europe/Moscow, AU→Australia/Sydney, CA→America/Toronto, BR→America/Sao_Paulo, MX→America/Mexico_City, ID→Asia/Jakarta, KZ→Asia/Almaty, AR→America/Argentina/Buenos_Aires, CL→America/Santiago, ES→Europe/Madrid, PT→Europe/Lisbon, DE→Europe/Berlin, NZ→Pacific/Auckland, MN→Asia/Ulaanbaatar, GL→America/Nuuk, UA→Europe/Kyiv, UZ→Asia/Tashkent, VN→Asia/Ho_Chi_Minh, CY→Asia/Nicosia, EC→America/Guayaquil, MY→Asia/Singapore, CN→Asia/Shanghai, US→America/New_York, PG→Pacific/Port_Moresby, PF→Pacific/Tahiti, KI→Pacific/Tarawa, CD→Africa/Lagos), 그 밖은 목록 첫 항목. 모르는 코드면 null.
- `listCountries(): { code: string; en: string; ko: string }[]` — `ko` 기준 정렬.
- `countryLabel(code: string, locale: Locale): string` — ko 면 한국어, 아니면 영어(P3 가 ja·zh).
- `COUNTRY_KO: Record<string, string>` — 패키지의 248개 코드 전부.

- [ ] 테스트: 248개 코드마다 `COUNTRY_KO` 가 있다 / `DEFAULT_ZONE` 값은 그 나라 목록 안에 있다 / `countryTimeZones("KR")` = `["Asia/Seoul"]`, `("US")` 에 `America/New_York` 포함 / `defaultTimeZone("RU")` = `Europe/Moscow`, `("GB")` = `Europe/London`, `("XX")` = null / `countryLabel("GB","ko")` = `영국`, `("GB","en")` = `United Kingdom`.
- [ ] RED → 구현 → GREEN → 커밋 `feat(countries): 전 세계 국가 목록·타임존 (countries-and-timezones)`.

### Task 13: 출생지 모양 — `OTHER` 를 "타임존 모양(어느 나라든)" 으로

**Files:** `src/lib/regions.ts`(+test), `src/lib/profiles/input.ts`(+test), `src/lib/profiles/store.ts`(+test), `src/app/[locale]/report/_lib/subject.ts`(+test), `src/lib/profiles/to-birth-input.test.ts`, `src/app/[locale]/match/_lib/to-counterpart.ts`(+test), `src/app/[locale]/funnel/_lib/toProfileBody.test.ts`.

**Interfaces:**
- `Country` 타입·`COUNTRIES`·`"OTHER"` 삭제. `RegionCountry` 유지. `isRegionCountry(v: string): v is RegionCountry` export.
- `BirthPlaceInput = { country: RegionCountry; regionId: string } | { country: string; timeZone: string }` — 구분은 `"regionId" in bp`.
- zod: 두 모양의 `z.union`. 타임존 모양은 `isCountryCode(country) && !isRegionCountry(country) && countryTimeZones(country).includes(timeZone)` 아니면 거부(목록 대조, 정규화 없음).
- `resolveBirthPlace`: 타임존 모양 → `{ timeZone, longitude: null }`.
- `StoredBirthPlace` 그대로(`regionId: null`). store/subject 의 `bp.country !== "OTHER" ? bp.regionId : null` → `"regionId" in bp ? bp.regionId : null`.
- `toCounterpart`: `Draft.country: string`, `timeZone: string`. 지역 국가 → 대표 지역, 아니면 `{ country, timeZone }`.
- 테스트의 `{ country: "OTHER", timeZone: "Europe/London" }` 는 전부 `{ country: "GB", timeZone: "Europe/London" }` 로. 추가: 지역 국가+timeZone 거부, 그 나라 목록에 없는 타임존 거부, 모르는 코드 거부.

### Task 14: UI — 국가 콤보박스, 나라별 타임존 셀렉트

**Files:** Create `src/components/CountryCombobox.tsx` (`CountrySelect.tsx` 삭제). Modify `src/components/TimeZoneSelect.tsx`(`options: string[]` prop, 세계 목록 제거), `BirthPlaceStep.tsx`, `ReviewStep.tsx`, `NewPersonForm.tsx`, `MatchForm.tsx`.

- `CountryCombobox({ value: string; onChange: (code: string) => void; locale: Locale })` — 닫힌 상태: 선택 국가 라벨 버튼. 열면 검색 인풋(자동 포커스) + 목록(`listCountries()` 를 라벨·영어명·코드로 필터, 최대 높이 스크롤). 선택하면 닫힘. `role="combobox"`/`listbox`/`option`, Escape 로 닫기.
- BirthPlaceStep: 콤보박스 아래, 지역 국가면 지역 목록+잘 모르겠어요(지금), 아니면 `countryTimeZones` 가 1개면 "타임존: Europe/London" 한 줄, 여럿이면 `TimeZoneSelect options`. 국가를 바꾸면 지역 국가 → 대표 지역, 아니면 `{ country, timeZone: 브라우저 tz ∈ 목록 ? 그것 : defaultTimeZone(code) }`.
- NewPersonForm: 콤보박스 + 다중 타임존 국가면 `TimeZoneSelect`. 힌트 문구 유지.
- ReviewStep: 타임존 모양은 `${countryLabel} · ${timeZone}`.
- 브라우저 확인: `/en/funnel` 에서 "영국" 검색 → 선택 → 타임존 한 줄; "러시아" → 셀렉트(모스크바 기본); 한국 → 지역 목록. 콘솔 오류 0.
- 커밋 `feat(funnel,match): 국가 콤보박스 — 전 세계 국가, 나라별 타임존`.

### Task 11: 전체 검증

- [ ] **Step 1:** `npm run lint` → 오류 0.
- [ ] **Step 2:** `npm run typecheck` → 오류 0.
- [ ] **Step 3:** `npm test` → 전부 PASS.
- [ ] **Step 4:** `npm run build` (백그라운드, 2분 넘을 수 있다) → 성공.
- [ ] **Step 5: 끝에서 끝까지** — preview 에서 `/en/funnel` 뉴욕으로 입력 → 저장(로그인 없이 202 드래프트 또는 로그인 상태 201) → 리포트 페이지의 시주가 Task 2 의 뉴욕 규칙과 맞는지 한 사례 확인.
- [ ] **Step 6:** 남은 변경이 없으면 끝. 사용자에게 머지 여부를 묻는다(superpowers:finishing-a-development-branch).
