import { z } from "zod";
import type { Locale } from "@/i18n/locales";
import { EXAMPLES } from "./examples";

export interface FlowItem {
  title: string;
  body: string;
}

export interface FlowMonthBody {
  /** 1‥12. 명리 연도 안에서의 순서다 — 달력 월이 아니다 */
  monthIndex: number;
  title: string;
  body: string;
}

/** 01 — 대표 제목 + 본문 + 첫 화면의 키워드 */
export interface OverviewContent {
  title: string;
  body: string;
  keywords: string[];
}

/** 02·03 — 배경 한 문단 + 항목 3개 */
export interface ItemsContent {
  lead: string;
  items: FlowItem[];
}

/** 04·05·06 — 배경 한 문단 + 이어지는 본문 */
export interface ProseContent {
  lead: string;
  body: string;
}

/** 07 — 12개월 전부 */
export interface MonthsContent {
  lead: string;
  months: FlowMonthBody[];
}

/** 08 — 항목 3개 + 마지막 한 문장 */
export interface ClosingContent {
  lead: string;
  items: FlowItem[];
  closing: string;
}

export interface FlowSectionSpec {
  /**
   * 이 섹션 스키마의 버전. flow_sections.schema_version 에 기록된다.
   * shape 을 바꿀 때만이 아니라 프롬프트 의미가 바뀌었을 때도 올린다.
   *
   * ⚠️ 올리면 이미 판 흐름 전부가 다음 열람에서 다시 생성된다. entitlements 행이
   * 남아 있어 지갑은 안 깎이지만 LLM 호출은 다시 든다. 올리기 전에 비용을 계산할 것.
   */
  version: number;
  /**
   * content 의 유일한 shape 정의. 리포트·궁합과 같은 상수다.
   *
   * 한때 팩토리였다 — 삭제된 08(변곡점)의 정의역이 그 해의 계산 결과를 따라
   * 달라졌기 때문이다. 08 이 사라지면서 컨텍스트가 필요한 섹션이 없어져 상수로
   * 돌아왔다. 정의역이 런타임 값에 묶이는 섹션을 다시 만들 거면 그 복잡성
   * (스키마·예시·검증 세 자리가 같은 컨텍스트를 봐야 한다)을 먼저 계산할 것.
   */
  /** locale 팩토리 — 리포트·궁합과 같은 모양. 한때 팩토리였다가 상수가 됐는데(아래 주석), 언어 배율 때문에 다시 팩토리다. */
  schema: (locale: Locale) => z.ZodType;
  /** 이 섹션만 재생성할 때 LLM 에 줄 지시문 */
  prompt: string;
  /**
   * 문체를 잡아주는 짧은 예시, 네 언어(examples.ts — 스펙 §3.3). 한 언어가 빠지면 컴파일 에러다.
   *
   * ⚠️ 예시도 FLOW_SYSTEM_PROMPT 규칙을 지켜야 한다 — 연도·월·날짜를 쓰면
   * "쓰지 말라" 는 규칙보다 예시가 이긴다. **개수도 마찬가지다**: 삭제된 08 은
   * 변곡점 3개짜리 고정 예시를 들고 있다가, 0개인 해에서 모델이 예시를 따라
   * 없는 변곡점을 지어내 스키마에 걸렸다. 예시가 스키마를 어길 수 있는 섹션은
   * 만들지 말 것 — registry.test.ts 가 모든 예시를 자기 스키마로 검증한다.
   */
  example: Record<Locale, string>;
}

const item = z.object({ title: z.string().min(1), body: z.string().min(1) }).strict();

/**
 * 항목 3개. 기획서는 "3개 정도" 라고 쓰지만 정확히 3개로 굳힌다 — 개수를
 * 프롬프트로 부탁하면 지켜지지 않는 날이 오고, 화면은 그때 2개짜리 목록을 받는다.
 */
const items = z.array(item).length(3);

/**
 * 12개월 목록(07 전용). **개수 + 정의역 + 중복 금지** 셋이 모여야 집합이 정확히
 * 일치한다. 하나만 빠져도 "개수는 맞는데 한 달이 비고 다른 달이 두 번" 이 통과한다.
 *
 * 정의역이 union 리터럴로 그대로 JSON Schema 의 const/enum 이 되어 LLM 이 본다.
 * refine 으로 좁히면 검증은 되지만 LLM 은 그 제약을 못 봐서 틀린 뒤에야 걸린다.
 * (중복 금지만은 JSON Schema 로 표현할 수 없어 superRefine — 런타임 몫이다)
 */
function monthList(allowed: readonly [number, number, ...number[]]) {
  const domain = z.union(
    allowed.map((n) => z.literal(n)) as [
      z.ZodLiteral<number>,
      z.ZodLiteral<number>,
      ...z.ZodLiteral<number>[],
    ],
  );

  const body = z
    .object({
      monthIndex: domain as z.ZodType<number>,
      title: z.string().min(1),
      body: z.string().min(1),
    })
    .strict();

  return z
    .array(body)
    .length(allowed.length)
    .superRefine((arr, ctx) => {
      if (new Set(arr.map((m) => m.monthIndex)).size !== arr.length) {
        ctx.addIssue({ code: "custom", message: "monthIndex 가 중복되었습니다" });
      }
    });
}

const ALL_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

const overview = z
  .object({
    title: z.string().min(1),
    body: z.string().min(1),
    keywords: z.array(z.string().min(1)).length(4),
  })
  .strict();

const withItems = z.object({ lead: z.string().min(1), items }).strict();

const prose = z.object({ lead: z.string().min(1), body: z.string().min(1) }).strict();

const months = z.object({ lead: z.string().min(1), months: monthList(ALL_MONTHS) }).strict();

const closing = z
  .object({ lead: z.string().min(1), items, closing: z.string().min(1) })
  .strict();

/** 모든 섹션에 걸리는 공통 규칙. 한 곳에 두어 한쪽만 고쳐지는 일을 막는다. */
const COMMON_RULE =
  "연도·월·날짜를 지어내지 마라 — 시간 표시는 계산된 값이 화면에서 붙는다. " +
  "과거형이나 미래형으로 시점을 못박지 마라: 사용자는 지난 해도 다가올 해도 고를 수 있고, " +
  "다가올 해는 시간이 지나면 지난 해가 된다. '~하기 쉬운 해예요' 처럼 시제 중립으로 쓴다.";

/**
 * 흐름 서술 섹션. section_key = 이 객체의 키. 렌더 순서도 이 선언 순서다.
 *
 * 리포트의 SECTIONS 와 나란한 구조지만 tier·storage 가 없다 — 무료/유료로 갈리지
 * 않고 저장소가 하나다. (궁합의 MATCH_SECTIONS 와 같다)
 */
export const FLOW_SECTIONS = {
  overview: {
    // v2: 배경(대운) 위치가 이 해의 성격을 정하지 않는다는 우선순위 규칙을
    // prompt·example 에 넣었다(§R6) — FLOW_SYSTEM_PROMPT 의 같은 규칙과 함께
    // 프롬프트 의미가 바뀐 것이라 올린다. system.ts 최상단 주석에 왜 이 세
    // 섹션만 올렸는지 적어 뒀다.
    version: 2,
    schema: (_locale: Locale) => overview,
    prompt: [
      "01 한 해의 흐름. 이 해 전체를 관통하는 주제를 정한다.",
      "title 은 이 해를 한마디로 압축한 대표 문장이다. 예: '넓히기보다 내 것을 분명하게 만드는 해'.",
      "body 는 큰 배경(오래 이어지는 흐름)과 이 해의 기운이 만나 어떤 흐름이 만들어지는지 4~6문장.",
      "큰 흐름 안에서 이 해가 어떤 위치인지도 자연스럽게 포함하되, 이 해의 성격을 결정하는 것은 이 해 자체의 흐름이다 — [사실]의 배경 위치(예: 여러 해에 걸쳐 비슷하게 유지된다고 적힌 줄)만 보고 '시작되는 해' 나 '마무리되는 해' 라고 단정하지 마라. 배경이 실제로 바뀌는 해라면(배경 전환이 [사실]에 있으면) 그것도 여기서 분명히 말한다.",
      "길흉 총평으로 만들지 마라 — 좋은 해 / 나쁜 해가 아니라 어떤 방향의 해인가를 쓴다.",
      "keywords 는 이 해를 대표하는 낱말 4개. 각 2~4글자의 명사.",
      COMMON_RULE,
    ].join("\n"),
    example: EXAMPLES.overview,
  },

  rising: {
    version: 1,
    schema: (_locale: Locale) => withItems,
    prompt: [
      "02 힘이 실리는 것. 이 해에 평소보다 자연스럽게 쓰기 쉬워지는 힘 3가지.",
      "타고난 강점을 다시 설명하지 마라 — '원래 잘하는 것' 이 아니라 '이 해에 평소보다 사용하기 쉬워지는 힘' 이다.",
      "각 item 의 title 은 그 힘을 한 줄로, body 는 2~3문장으로 실제 생활 장면과 함께 쓴다.",
      "각 item 에 '원래는 …지만 이 해에는 …' 같은 대비를 최소 한 번 넣어라.",
      COMMON_RULE,
    ].join("\n"),
    example: EXAMPLES.rising,
  },

  straining: {
    version: 1,
    schema: (_locale: Locale) => withItems,
    prompt: [
      "03 부담되는 것. 이 해에 평소보다 에너지를 많이 쓰게 되는 지점 3가지.",
      "'조심하세요' 같은 경고가 아니다. 사용자가 '그래서 이 시기가 유독 힘들었구나' 라고 이해하게 만드는 것이 목적이다.",
      "핵심 질문은 '어디에서 평소보다 힘을 많이 쓰게 되는가' 다.",
      "각 item 에 '원래는 …지만 이 해에는 …' 같은 대비를 최소 한 번 넣어라.",
      COMMON_RULE,
    ].join("\n"),
    example: EXAMPLES.straining,
  },

  work: {
    version: 1,
    schema: (_locale: Locale) => prose,
    prompt: [
      "04 일과 선택. 일·사업·프로젝트·공부·진로·개인 목표 등 무언가를 해내고 고르는 과정 전체를 다룬다.",
      "직장인만 전제하지 마라. 퇴사·창업·이직을 권하거나 결과를 예언하지 마라.",
      "다룰 것: 확장과 정리 중 어디에 무게가 실리는지, 새로 시작하기와 기존 것을 강화하기, 혼자와 협업, 선택의 기준, 성과를 내는 방식.",
      "선택의 결과가 아니라 **판단의 기준**을 준다.",
      "lead 는 한 문장, body 는 5~7문장의 이어지는 글이다.",
      COMMON_RULE,
    ].join("\n"),
    example: EXAMPLES.work,
  },

  relating: {
    version: 1,
    schema: (_locale: Locale) => prose,
    prompt: [
      "05 관계. 연애만이 아니라 인간관계 전반을 다룬다.",
      "특정 인물이 나타난다고 예측하지 마라. 관계의 지속·이별·결혼을 예언하지 마라.",
      "다룰 것: 관계에서 달라지는 태도, 넓어지는 관계와 깊어지는 관계, 에너지를 많이 쓰게 되는 패턴, 갈등이 생겼을 때 나타나기 쉬운 모습, 기억할 태도.",
      "'원래 사람을 어떻게 대하는가' 가 아니라 '이 해에 무엇이 평소와 달라지는가' 를 쓴다.",
      "lead 는 한 문장, body 는 5~7문장의 이어지는 글이다.",
      COMMON_RULE,
    ].join("\n"),
    example: EXAMPLES.relating,
  },

  money: {
    version: 1,
    schema: (_locale: Locale) => prose,
    prompt: [
      "06 돈과 현실. 돈이 들어올지 나갈지를 예측하지 말고, 돈·수입·소비·성과·안정·현실적 책임을 대하는 **태도**가 어떻게 달라지기 쉬운지 쓴다.",
      "금지: 투자 종목 추천, 투자 시점 예측, 수익 보장, 부동산 매수/매도 지시, 큰돈이 들어온다는 단정, 횡재, 복권·도박.",
      "lead 는 한 문장, body 는 5~7문장의 이어지는 글이다.",
      COMMON_RULE,
    ].join("\n"),
    example: EXAMPLES.money,
  },

  months: {
    // v3: 08(변곡점 섹션)을 없애면서 그 몫을 여기로 옮겼다 — 변곡점 달의 body 가
    // "왜 여기서 방향이 꺾이는가" 까지 담는다. 07/08 로 나눴을 때 실제로 벌어진
    // 일은 역할 분담이 아니라 같은 달을 같은 어휘로 두 번 쓰는 것이었다(둘이
    // 같은 [사실] 전체를 받았고, 07 프롬프트가 "무엇이 달라지는지를 넣어라" 로
    // 08 의 질문을 절반 겹쳐 시켰다). 쓰는 손이 하나면 중복은 구조적으로 없다.
    // v2 는 §R5 의 07/08 짝 예시였다 — 그 짝 설계 자체가 폐기됐다.
    version: 3,
    schema: (_locale: Locale) => months,
    prompt: [
      "07 월별 흐름. 이 해의 12개 달을 **모두** 쓴다. monthIndex 1부터 12까지 하나씩, 빠짐없이.",
      "각 달은 title(그 달을 한 줄로) + body(2~4문장). 장문의 독립 리포트로 만들지 마라.",
      "기본은 **장면**이다 — 그 달 안에서 무엇을 하게 되고 무엇이 눈에 들어오는가.",
      "**변곡점이라고 표시된 달만 예외다**: 장면에 더해, 앞선 시기까지의 흐름이 여기서 왜 어느 쪽으로 꺾이는지를 body 에 반드시 넣는다. '앞선 시기까지 …하던 힘이 여기서부터 …쪽으로 옮겨가요' 같은 형태다. 표시되지 않은 달에는 이런 전환 서술을 쓰지 마라 — 전환이 흔해지면 진짜 전환이 묻힌다.",
      "각 달의 [사실]에 실린 관계·두드러지는 힘을 재료로 써서 달마다 다른 장면을 만들어라. 두 축(받쳐줌·흔들림)만 보고 쓰면 같은 표현이 여섯 번 반복된다.",
      "**모든 달을 설명하되 모든 달이 특별하다고 말하지 마라.** 변화가 작은 달은 '앞선 흐름이 이어지는 달' 로 솔직하게 쓴다.",
      "12개 달은 하나의 연간 흐름 안에서 이어져야 한다. 같은 말(예: '새로 시작하는 달')을 여러 달에 반복하지 마라. lead 는 12개 달이 그리는 한 해의 호(弧)를 한두 문장으로 요약한다.",
      COMMON_RULE,
    ].join("\n"),
    example: EXAMPLES.months,
  },

  closing: {
    version: 1,
    schema: (_locale: Locale) => closing,
    prompt: [
      "08 이 해의 포인트. 앞의 내용을 요약하지 말고, 이 흐름에서 가져갈 태도와 행동 3가지를 준다.",
      "각 item 의 body 에 실제로 해볼 수 있는 것 하나를 포함한다.",
      "closing 은 '가장 기억할 한 가지' 다 — 한 문장으로 끝낸다.",
      COMMON_RULE,
    ].join("\n"),
    example: EXAMPLES.closing,
  },
} as const satisfies Record<string, FlowSectionSpec>;
