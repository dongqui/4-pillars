# 향후 확장 (백로그)

- 궁합 서비스
- AI 상담
- 오늘의 운세 / 월운 / 세운
- 대운 리포트
- 가족 사주 관리
- 구독 모델

## /home 프로필 화면에서 미룬 것

2026-07-31 `feat/home-profiles` 최종 리뷰에서 나왔지만 이번 범위 밖으로 둔 항목들.

**결제 붙이기 전에 처리하려던 것**

2026-08-11 `feat/portone-payment` 로 결제가 붙었지만 아래 두 항목은 미처리 상태다. 프로필 삭제 기능이 없어(`src/`에 `DELETE FROM profiles` 또는 `deleteProfile` 없음) 1번은 현재 데이터 위험은 없다.

- `purchases.profile_id`가 `ON DELETE CASCADE`다. 프로필 삭제가 생기면 결제 내역이 같이 지워진다 — 환불·분쟁·회계 때문에 결제 기록은 대상보다 오래 살아야 한다. `ON DELETE SET NULL`로 바꾸는 새 마이그레이션이 필요하다 (0007을 고치면 이미 적용된 DB에는 반영되지 않는다). (2026-08-17 참고: 이용권 전환 이후 신규 행은 `profile_id`가 항상 NULL이라 새로 생기는 행에는 더 이상 해당하지 않는다 — 과거에 프로필 단위로 쌓인 행에만 남는 위험이다.)
- `purchases_paid_unique`는 `profile_id IS NULL` 행을 제약하지 못한다 (SQL은 NULL을 서로 다르게 본다). 프로필 단위가 아닌 상품(구독 등)은 `(user_id, product)` 기준 제약을 따로 걸어야 한다.

**~~`/report` 실데이터 배선 때 처리~~ — 2026-08-04 해소**

`getProfile(userId, id)`가 `user_id`로 함께 필터해(`src/lib/profiles/store.ts`) id만으로는 남의 프로필을 조회할 수 없고, `parseProfileParam`이 `?profile`을 `/^\d+$/`로 검증해(`src/app/report/_lib/access.ts`) 형식이 다른 값은 DB에 닿기 전에 걸러낸다. 없는 프로필과 남의 프로필을 구분하지 않고 둘 다 `notFound()`.

- ~~섹션 수 모델이 두 벌이다.~~ 2026-08-02 해소. `environment`(화면 07)를 레지스트리에 넣어 총 13개(히어로 `overview` + 화면 01–12)가 됐고, 유료 8개가 잠금 목록 05–12와 1:1로 맞는다.

**UX 다듬기**

- 빈 상태에서 "0개 · 전체 리포트 0개" 캡션이 "아직 저장된 프로필이 없어요" 바로 위에 중복으로 뜬다.
- `AddProfileButton`의 비활성 상태가 `role` 없는 `div`라 보조기술에 전달되지 않는다.
- `ProfileRow.createdAt`이 `String(Date)`라 로케일 문자열이 된다. 지금은 아무도 읽지 않지만 첫 소비자가 걸린다.
- 랜딩에서 `/login`으로 가는 링크가 없다. `/home`이 로그인 후 행선이 된 지금, 로그인은 URL을 직접 쳐야만 들어갈 수 있다.
- 로그인 상태 퍼널에서 로딩 화면이 두 번 나온다. 퍼널의 `AnalyzingScreen`(최소 2.2초, "만세력 환산 · 오행 분석 중", `src/app/funnel/page.tsx`) → `/report?profile=<id>` → `LoadingScreen preset="report"`("리포트를 쓰고 있어요", LLM 생성이 끝날 때까지, `src/components/loading/LoadingScreen.tsx`). 문구는 각각 정확하지만 사용자에겐 스피너가 두 번이다. 퍼널의 최소 노출 시간을 이 갈래에서만 걷어내는 것을 검토.

## 리포트 발행 흐름에 남은 고리

2026-08-03 현재 흐름 검토에서 나온 것. 목표 흐름은 **"무료 사용자가 리포트를 받는다 → 로그인하면 그 프로필이 저장된다 → 결제하면 유료 섹션만 추가로 생성해 합친다"** 인데, 뒤쪽(증분 생성·캐싱)은 이미 서 있고 앞쪽 두 고리가 비어 있다.

이미 되는 것(참고): `handleSaju`가 `missing` 섹션만 생성해 캐시분과 합치고, 캐시는 프로필·유저가 아니라 원국 단위(`chartKey` = 4기둥+성별)로만 잡힌다(2026-08-25 운세 섹션이 사라지면서 대운 기산값·기준 연도를 함께 묶던 `luckKey` 축도 같이 없어졌다). 그래서 무료로 뽑아둔 섹션은 로그인·결제 여부와 무관하게 그대로 재사용된다.

**1. ~~`/report` ↔ 생성 파이프라인 배선~~ — 2026-08-04 해소**

`/report`가 `?profile=<id>`를 실제 조회로 이어 원국을 계산하고(`analyze`), `produceSections`로 해석을 생성·캐시해 렌더한다(`src/app/report/page.tsx`). 셸을 먼저 보내고 본문은 `<Suspense>`로 스트리밍한다.

- 설계: `docs/superpowers/specs/2026-08-01-report-real-data-design.md`
- 계획: `docs/superpowers/plans/2026-08-01-report-real-data.md`
- ~~콜백은 승격 후 `/home?saved=1`로 보낸다~~ — 2026-08-04 해소. `/report?profile=<id>`가 실데이터를 렌더하게 됐으므로 승격 갈래의 행선지를 리포트로 옮겼다(`src/app/api/auth/callbacks/[provider]/route.ts`). 남은 것: §3(결제)이 붙으면 이 갈래를 체크아웃으로 옮긴다.

**2. ~~익명 사용자의 입력값 보존~~ — 2026-08-04 해소**

`POST /api/profiles`가 세션 유무로 갈린다 — 없으면 Upstash Redis 드래프트 + `draft` 쿠키(202), OAuth 콜백이 그 손잡이로 프로필을 만들고 `/report?profile=<id>`로 보낸다(2026-08-04 §1 해소로 리포트가 실데이터를 렌더하게 되면서 행선지가 `/home?saved=1`에서 옮겨왔다). `/report`의 "전체 결과 보기"가 비로그인일 때 `/login?next=/report`로 가는 입구다.

- 설계: `docs/superpowers/specs/2026-08-04-anonymous-draft-design.md`
- 남은 것: 익명 LLM 호출 레이트리밋. 아래 3번과 §1이 익명 생성 경로를 열 때 필요해진다. GET `/report`가 이제 생성 진입점이 됐다는 점도 같이 걸린다 — POST였던 퍼널 제출은 한 번뿐이었지만 GET 페이지는 새로고침·뒤로가기·재시도·복수 탭이 전부 트리거고, 같은 원국이 캐시 미스인 동안 in-flight 중복을 막을 장치가 없어(`src/app/report/page.tsx` → `produceSections`) 각각 온전한 생성이 돈다. 서버리스에서 응답이 끊기면 LLM 비용은 나가고 캐시는 못 채우는 조합도 가능하다.

**3. 결제 연동과 `sectionKeys` 확장**

유료 요청 경로 자체가 아직 없다.

- `src/app/api/saju/route.ts`가 `FREE_SECTION_KEYS`를 하드코딩한다(결제 전이라 의도된 상태). 유료는 `SECTION_KEYS` 전체를 넘기면 무료 4개는 캐시 히트로 빠지고 유료 9개만 LLM을 탄다 — 핸들러는 이미 그렇게 갈라진다.
- `/report`의 `getReportAccess().isPaid`는 여전히 `?paid=true` 개발용 쿼리 토글이지만(`src/app/report/_lib/access.ts`), 이제 `NODE_ENV !== "production"`으로 감싸 프로덕션에서는 무시된다 — 픽스처만 있던 시절과 달리 지금은 붙이면 DeepSeek로 유료 9섹션을 실제 생성하고, 그 결과가 원국 단위 공유 캐시에 영구 저장돼 결제가 붙은 뒤에도 그 원국은 공짜가 되는 경로였기 때문이다. 프로필이 있는 요청은 `access.isPaid || profile.isPaid`로 OR해(`src/app/report/page.tsx`) `getProfile`의 `purchases` 조인 결과도 함께 읽는다(`src/lib/profiles/store.ts`). 남은 것: 실제 결제 요청 경로 — `purchases`에 행을 넣는 코드가 아직 없어 `profile.isPaid`는 항상 false다.
- 유료 9섹션(전체 13섹션)을 열면 `maxDuration = 60`을 다시 봐야 한다. 옛날에 가장 느리던 `daeunOutlook`은 2026-08-25 운세 섹션 정리로 사라졌고, 지금은 특정 섹션이 아니라 병렬 호출 전체의 꼬리가 문제다.
- 위 "결제 붙이기 전에 처리" 두 항목(`purchases` CASCADE, `purchases_paid_unique`)이 같이 걸린다.

**4. 유료인데 섹션이 빠지면 화면에 신호가 없다**

`ReportBody`(`src/app/report/_components/ReportBody.tsx`)는 유료 갈래에서 `content.emotion && <EmotionSection/>` 식으로 섹션마다 존재 여부만 본다. `PromptedGenerator`(`src/app/api/saju/_lib/prompted.ts`)가 섹션별 생성 실패를 삼키고 나머지로 넘어가므로 이건 예외가 아니라 정상 경로고, 유료 전 섹션 경로가 `maxDuration = 60`을 넘길 수 있다고 `page.tsx` 주석 자체가 인정한다. 그래서 유료 프로필의 한 섹션이 빠지면 잠금 카드도 에러도 없이 리포트가 04에서 그냥 끝나는데, 같은 순간 `/home` 카드는 `isPaid`만 보고 "전체 리포트"를 표시한다(`src/app/home/_lib/to-profile-card.ts`). 설계 §7의 "`overview`만 있으면 있는 것만 렌더" 규칙은 무료 4섹션 시절에 정한 것이라, 유료 화면에서 빠진 섹션을 사용자에게 알리는 문제는 아직 다루지 않는다.

**5. `/report` 배선 자체에 테스트가 없다**

조각들(`parseProfileParam`, `getProfile`, `toBirthInput`, `toReportMeta`, `produceSections`)은 각각 테스트가 있지만, 그것들을 잇는 `page.tsx`의 결정은 테스트되지 않는다: `sectionKeys` 선택(틀리면 조용히 유료 9섹션어치 LLM 비용이 나간다), absent/invalid/세션 없음 세 갈래, 리다이렉트 타깃, `overview` 부재 → `ReportError`. 리포 전체에 `*.test.tsx`가 하나도 없어(서버 컴포넌트 테스트 인프라 부재) 관행에는 맞는다. 최소한 `sectionKeys` 결정만이라도 순수 함수로 뽑으면 테스트할 수 있다.

**6. `src/app/api/saju/_lib`가 이제 두 진입점의 공용 코어다**

`/report/page.tsx`가 거기서 `generator`·`produce`·`store`·`sections`·`types` 5개 모듈을 import한다(운세 섹션과 함께 `store-luck`이 사라져 하나 줄었다). `_lib`는 관례상 "라우트 전용"을 뜻해 소유권이 흐려 보인다. `src/lib/saju/generation/` 같은 자리로 옮기는 것을 검토.

**7. 퍼널과 리포트의 `toBirthInput`이 같은 프로필에 다른 경도를 줄 수 있다 — P2 로 해소 (2026-10-20)**

원래 문제: 퍼널은 지역을 못 찾으면 국가 기본 경도로 물러서고 리포트의 `toBirthInput`(`src/lib/profiles/to-birth-input.ts`)은 경도를 아예 안 넘겨 서울(127)로 떨어졌다. P1 로 `/ja` 가 열리자 ja 사용자가 출생지를 건너뛴 프로필이 실제로 서울로 계산됐다.

P2(`docs/superpowers/specs/2026-10-20-birthplace-timezone-design.md`)가 구조를 바꿨다. 프로필 행이 `birth_time_zone`·`birth_longitude` 를 직접 들고(0059·0060), `toBirthInput` 은 지역 목록을 다시 보지 않는다. 퍼널의 죽은 `toBirthInput` 과 `resolveLongitude` 는 지웠다. 퍼널은 시간을 알면 출생지를 반드시 보낸다("잘 모르겠어요" = 국가 대표 지역). 타임존 컬럼이 없는 옛 행은 읽을 때 `country/region_id` 로 역산한다.

남은 것: P2 이전에 출생지 없이 저장된 행(`birth_time_zone IS NULL AND birth_country IS NULL`)은 그대로 서울로 센다. 전부 ko 퍼널·궁합 폼이 만든 행이라 틀린 결과는 아니다.

**7-1. 원국이 바뀐 프로필의 저장 산출물 (2026-10-20 추가)**

P2 로 시주가 바뀌는 기존 프로필이 두 부류 있다. (1) 서머타임·UTC+8:30 시기를 IANA 데이터로 반영하면서 한국 1948~1961·1987~1988, 일본 1948~1951 출생(시간 있음). (2) 동경 135° 동쪽(도쿄 등 일본 대부분) 출생 — 만세력의 보정이 분 ≥ 60 을 시로 올리지 않던 버그가 교정돼 분 ≥ 41(도쿄) 출생의 시주가 한 시진 뒤로 옮겨진다. 둘 다 교정이지만, 리포트 본문은 `chart_key` 캐시라 새 원국으로 다시 만들어지는 반면 `flows`·`matches`·상담은 프로필 id 에 매여 저장된 LLM 본문이 옛 원국으로 남는다. 한 페이지 안에서 기둥(새 원국)과 본문(옛 원국)이 어긋날 수 있다. 몇 명인지 모르고 다시 만들면 이용권·LLM 비용이 들어 P2 에서는 손대지 않았다. 영향 행 수:

```sql
SELECT count(*) FROM profiles
WHERE time_known AND deleted_at IS NULL
  AND (
    -- (1) 서머타임·UTC+8:30 시기
    ((birth_time_zone IS NULL OR birth_time_zone IN ('Asia/Seoul', 'Asia/Tokyo'))
      AND ((birth_year BETWEEN 1948 AND 1961) OR (birth_year BETWEEN 1987 AND 1988)))
    -- (2) 동경 135° 동쪽 (P2 이전 JP 행은 경도 컬럼이 없어 국가로 잡는다)
    OR (birth_country = 'JP' AND (birth_longitude IS NULL OR birth_longitude > 135))
  );
```

수가 작으면 해당 프로필의 `flows`·`matches`·상담을 무효화하고 다시 만들게 하는 쪽이 간단하다.

**8. `not-found.tsx`가 없어 `notFound()`가 Next 기본 영문 404로 떨어진다**

이번 작업이 처음으로 `notFound()`를 사용자가 실제로 도달할 수 있는 자리(`/report?profile=` 형식 오류·없는 프로필·남의 프로필)에 놓았다. 오래된 북마크나 다른 계정으로 로그인해 들어온 평범한 경로에서 헤더 없는 `404 | This page could not be found.`가 나온다.

**9. 코드 품질 소소한 것들**

- `getProfile`의 `is_paid` LEFT JOIN이 `listProfiles`와 SQL이 그대로 중복된다(`src/lib/profiles/store.ts`) — 세 번째 호출자가 생기면 SQL 조각으로 뽑는다.
- 502 응답 문구 `"해석 생성에 실패했습니다"`가 HTTP를 모르는 `produce.ts`의 `GenerationError` 생성자에 산다(`src/app/api/saju/_lib/produce.ts`) — `handler.ts`가 `e.message`를 그대로 응답에 싣는다. `GenerationError`엔 코드만 붙이고 문구는 호출자로 옮기는 편이 낫다.
- `ReportError`의 "잠시 뒤 다시 시도"(`src/app/report/_components/ReportError.tsx`)가 원국 계산(`analyze`) 실패 갈래엔 안 맞는다 — 그 실패는 결정적이라 재시도해도 같은 결과다.
- `page.tsx`의 `let analysis;`가 명시 타입 없이 추론에 기댄다.
- `produce.test.ts`가 검증-드롭 경로(스키마 불통과 섹션)와 저장 페이로드를 직접 검사하지 않는다 — `handler.test.ts`가 지금은 같은 경로를 덮지만, `handleSaju`가 더 얇아지면 새는 자리가 된다.
- `access.test.ts`의 `?paid=true` 두 케이스가 앰비언트 `NODE_ENV`에 기댄다 — `vi.stubEnv("NODE_ENV", "development")`로 명시하면 CI가 `NODE_ENV=production`을 내보낼 때도 오해할 여지가 없다.

**10. `overview`가 무관용(zero-tolerance) 스키마다**

`overview`는 이제 `.length(4)`인 `traits` 배열에 `headline`·`summary`까지 한 번의 tool 호출로 모두 담아야 통과한다. 옛 `overview`는 `keywords`가 3~6개 범위였어서 개수가 조금 흔들려도 통과했는데, 지금은 정확히 4개가 아니면(trait 하나만 필드가 비어도) 객체 전체가 실패한다. 실패는 `produce.ts`에서 `console.warn`만 하고 조용히 넘어가고, `page.tsx`는 `overview`가 없으면 리포트 전체를 `ReportError`로 떨어뜨린다 — 성향 카드 하나의 흠이 리포트 전체를 막는 경로다. 흔들림이 실제로 관측되면 두 방향을 검토: `.min(3).max(4)`로 완화(히어로 그리드도 01 카드 목록도 3개까지는 레이아웃이 버틴다), 또는 사용자에게 보이는 신호 추가. 위 4번 항목(유료 섹션 누락에 신호가 없다)과 같은 종류의 문제다.

**11. `registry.ts`의 `overview.example`이 trait 을 1개만 보여준다**

다른 섹션들(`strengths`, `emotion` 등)도 예시에 min 미만의 조각만 보이는 관례를 따르지만, 그 관례는 범위 제약(`min`~`max`)을 위해 정한 것이다. `overview`는 개수가 정확히 4개로 고정돼 있고 하나라도 부족하면 위 10번처럼 섹션 전체가 실패하는 유일한 자리라, 예시가 "몇 개를 보여줄지"가 아니라 "정확히 몇 개가 필요한지"를 흐릴 수 있다. 예시를 4개로 채우는 게 나을지는 실제 생성 결과에서 개수 누락이 보이면 다시 본다.

## 결제 연동 후속

2026-08-11 `feat/portone-payment` 구현에서 나온 것.

**1. 금액 불일치 결제 자동 취소**

`confirmPayment` 는 포트원 조회 금액이 주문 금액과 다르면 `purchases` 를 `failed` 로 내리고 로그만 남긴다 — 돈은 받은 상태다. 포트원 취소 API 를 붙여 자동 환불해야 한다. 현재는 콘솔에서 수동 처리.

**2. `Transaction.Cancelled` 웹훅 처리**

지금은 `Transaction.Paid` 가 아닌 이벤트를 전부 200 으로 흘려보낸다(`src/app/api/payments/webhook/_lib/handler.ts`) — 콘솔에서 환불해도 DB 에 반영되지 않는다.

**~~3. 이중 결제 시 `purchases_paid_unique` 위반 처리~~ — 2026-08-17 무의미해짐**

이용권 전환(`docs/superpowers/specs/2026-08-17-ticket-points-design.md`)에서 마이그레이션 0018 이 `purchases_paid_unique` 인덱스 자체를 지웠고, 주문 생성 API 도 `isPaid` 409 가드를 더 이상 두지 않는다 — 이용권은 같은 패키지를 반복 구매하는 게 정상이라 "프로필당 한 번" 전제가 사라졌다. 이 SQLSTATE 23505 는 이제 발생할 수 없다. 결제 인시던트를 파는 사람이 없는 코드를 쫓지 않도록 항목을 지운다.

**4. 미결제 상태로 굳은 주문을 자동 정산하는 스크립트**

`docs/issues/payment.md` 의 리컨실리에이션 조회를 정기적으로 돌려, 걸린 각 건에 `confirmPayment` 를 다시 실행한다.

**5. 웹훅·주문·완료 라우트에 테스트가 없다**

핸들러(`_lib/handler.ts`)에는 있지만 라우트 자체엔 없다. 포트원 SDK 목이 필요해 미뤘다.

**6. `use-payment.ts` 가 주문 응답을 런타임 검증하지 않는다**

`as OrderResponse` 로 단언만 하고 넘어간다.

**7. 결제 화면 컴포넌트 테스트가 없다**

jsdom/RTL 이 설치돼 있지 않다. 수단 0개일 때 버튼 잠김과 이중 제출 가드가 우선 대상.

**8. `/report` 의 `maxDuration = 60` 재검토**

결제가 붙은 뒤 다시 보기로 했던 값인데 미뤄졌다(`src/app/report/page.tsx`). 유료 전 섹션(13섹션) 경로가 가장 느린데, 결제 직후 첫 렌더가 바로 그 경로를 탄다.

**9. 환불은 아직 전부 수기 처리다 (2026-08-17 추가)**

`/checkout` 화면은 "사용하지 않은 이용권은 결제일로부터 7일 내 전액 환불 가능합니다"라고 안내하지만(`src/app/checkout/_components/CheckoutView.tsx`), 이 문구를 실행하는 코드가 없다 — `ticket_entries`의 `refund` reason 은 CHECK 목록에 자리만 있을 뿐 쓰는 곳이 없고, `Transaction.Cancelled` 웹훅은 여전히 200 으로 흘려보낸다(위 2번). 문구는 사람이 수기로 지키기로 하고 유지한다.

CS 가 환불 요청을 받으면:

1. 포트원 콘솔에서 해당 결제 건을 환불한다 (돈을 실제로 돌려주는 유일한 단계).
2. `ticket_wallets.balance` 를 환불 장수만큼 수기로 차감한다 — 단, `entitlements` 로 이미 소비된 장수보다 적게 차감하면 안 된다(잔액이 음수가 될 수 있는 유일한 경로가 이 수기 UPDATE 다. `CHECK (balance >= 0)` 가 실수를 막아 준다).
3. `ticket_entries` 에 `(user_id, delta: -N, reason: 'refund')` 행을 남긴다 — 원장에 남지 않으면 잔액이 왜 줄었는지 다음 CS 가 못 찾는다.
4. 이미 그 이용권으로 발급된 `entitlements`(열람 권한)는 취소하지 않는다 — 환불은 "장수를 돌려준다"는 뜻이지 "본 걸 못 보게 한다"는 뜻이 아니다. 프로필을 이미 열람했다면 열람 권한은 그대로 둔다.

자동화(포트원 환불 API 연동, 웹훅 반영, 잔액 조정 스크립트)는 여전히 하지 않는다 — 위 1·2번과 같은 미해결 항목이다.

## 이니시스 단일 채널 후속

2026-08-12 `feat/inicis-easypay` 로 수단 구성이 KG이니시스 채널 하나(카드·네이버페이·카카오페이·토스페이)로 바뀌면서 남은 것. 설계: `docs/superpowers/specs/2026-08-12-inicis-easypay-design.md`.

**1. 제휴 계약 전에는 `PORTONE_METHODS` 에 간편결제를 넣지 않는다**

카카오페이·토스페이·네이버페이는 포트원 콘솔에서 이니시스 채널에 제휴가 켜진 뒤에만 켠다. 계약 없이 켜면 화면에는 뜨고 결제창에서 실패한다 — 코드가 계약 상태를 알 방법이 없어 사람이 지키는 규칙이다.

**2. `/checkout` 육안 확인이 아직 안 됐다**

`src/app/checkout/_lib/methods.ts` 는 테스트가 없고 타입이 잡아 주는 것은 `id: "toss"` 뿐이다. 로고 칩(`PaymentMethodList.tsx` 의 `h-7 w-[42px]`)에 4글자 `toss` 가 들어가는지, 수단을 바꿀 때 안내문이 따라 바뀌는지는 눈으로만 확인된다. 수단을 켜기 전에 한 번 봐야 한다.

**3. Vercel env 등록 — "배포 없이 켠다"는 절반만 참이다**

`PORTONE_CHANNEL_KEY_INICIS`·`PORTONE_METHODS` 를 포함한 런타임 env 를 대시보드에 등록해야 한다(`.env*` 는 커밋되지 않는다). 그리고 Vercel 은 env 변경이 기존 배포에 반영되지 않아 **재배포가 필요하다** — 설계가 말하는 "배포 없이"는 코드 변경·리뷰 사이클이 없다는 뜻이지 재배포가 없다는 뜻이 아니다.

**4. 다른 진행 중 브랜치의 `handler.test.ts` 가 이 변경을 받으면 깨진다**

`method: "toss"` 를 400 의 예로 쓰는 케이스가 있는 브랜치들(`feat/landing-login-nav`, `feat/report-page`, `.claude/worktrees/` 의 워크트리들)은 머지할 때 그 한 줄을 같이 고쳐야 한다. 토스는 이제 정식 수단이라 200 이 나온다.
