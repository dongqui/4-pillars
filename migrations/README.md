# 마이그레이션

`scripts/migrate.mts` 가 `migrations/*.sql` 을 **파일명 순서로** 실행하고, 적용 여부를
`schema_migrations` 에 파일명으로 기록한다. 파일 하나에 SQL 문장은 하나만 담는다 —
Neon HTTP 드라이버가 한 쿼리에 문장을 여러 개 담는 것을 거부한다.

## 번호가 겹치는 자리

병렬로 개발된 갈래들이 같은 번호를 썼다. 아래 경우 모두 서로 다른 테이블을
건드리므로, 번호가 겹쳐도 파일명 정렬 순서로 실행하면 의존 관계가 어긋나지
않는다.

### 0012–0016

이용권 시스템과 main(궁합·상담)이 병렬로 개발되면서 세 기능이 번호를 나눠 썼다.
0012–0015 는 궁합·상담·이용권 세 갈래가 한 번호를 같이 쓰고, 0016 은 상담·이용권
두 갈래가 겹친다(궁합은 0015 에서 끝났다).

| 번호 | 궁합 쪽 | 상담 쪽 | 이용권 쪽 |
| --- | --- | --- | --- |
| 0012 | `profiles_kind` | `consultations` | `ticket_wallets` |
| 0013 | `matches` | `consultations_user_idx` | `entitlements` |
| 0014 | `matches_unique` | `consultation_messages` | `entitlements_unique` |
| 0015 | `match_sections` | `consultation_messages_idx` | `ticket_entries` |
| 0016 | — | `consultations_ticket_spent` | `ticket_entries_user_idx` |

### 0033

한 해의 흐름(flow) 기능과 main(사주 리포트 정리 · 궁합 v1 키 정리)이 병렬로
개발되며 세 갈래가 0033 을 같이 썼다.

| 번호 | flow 쪽 | main 쪽(사주 리포트) | main 쪽(궁합) |
| --- | --- | --- | --- |
| 0033 | `flows.sql` | `drop_saju_luck_sections.sql` | `match_sections_drop_v1_keys.sql` |

flow 쪽은 자기 안에서 `0033_flows` → `0036_flow_sections` → `0037/0038`(drop) →
`0039`~`0042`(재생성) 순으로 이어지는데, 그 사이에 다른 갈래의 0033 이 끼어도 이
순서는 안 깨진다 — 정렬은 번호가 아니라 파일명 전체 문자열로 하고, 세 갈래가
건드리는 테이블이 서로 겹치지 않기 때문이다.

**이름을 바꾸지 않는다.** `schema_migrations` 가 파일명으로 추적하므로, 위 두
경우(0012–0016, 0033) 어느 쪽이든 개명하면 이미 적용된 마이그레이션이 미적용으로
보여 재실행되거나 추적이 깨진다. **번호가 겹치는 걸 나중에 발견해도 그 자체로
재번호를 매길 이유가 되지 않는다** — 겹침은 병렬 개발의 흔적일 뿐, 겹친 두 파일
모두 이미 적용됐을 수 있다.

### 0062 가 0063~0065 뒤에 적용된 이유

P4(언어별 LLM 파이프라인)가 `saju_interpretation_sections` 에 `locale` 을 더하며 PK 를
`(chart_key, locale, section_key)` 로 바꿨다. 컬럼 추가(0061)와 다른 세 테이블의 `locale`
컬럼(0063~0065)은 순수 추가형이라 바로 적용했지만, PK 교체(0062)는 공유 개발 DB 에서 옛 코드의
`ON CONFLICT (chart_key, section_key)` 를 깨뜨리는 문장이라 P4 머지 직전에 파일을 만들어 적용했다.
`schema_migrations` 는 파일명으로 추적하므로 번호가 사이에 끼어도 적용된다(0033 과 같은 성질).

### 0066~0068 은 P5 머지 직전에 적용한다

P5(Paddle 결제)가 `purchases` 의 `currency`·`provider` 에 허용값 CHECK 와 NOT NULL 을 더한다
(0066 통화 · 0067 제공자 · 0068 제공자 NOT NULL). 셋 다 추가형이다 — 운영 DB 의 기존 행과
지금 main 의 코드가 쓰는 값(`KRW`·`portone`)이 전부 통과하고, 새 코드는 이 제약 없이도 동작한다.
그래도 파일만 두고 적용은 머지 직전으로 미뤘다: 개발 DB 가 운영 DB 라 제약을 먼저 걸어 둘 이유가
없고, 운영 순서("마이그레이션 → 푸시")에서 한 번에 지나가면 된다.

**다음 번호는 0069 부터다.**
