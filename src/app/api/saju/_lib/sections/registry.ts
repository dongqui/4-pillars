import { z } from "zod";
import type { Locale } from "@/i18n/locales";
import { KeyValue, LabeledText, ShortTitledText, TitledText, TraitNote } from "./primitives";
import { DECISION_AXES, WORK_AXES, axisCountWord, axisPromptLines, axisSchema } from "./axes";
import { EXAMPLES } from "./examples";

/** 무료 노출 여부. 어떤 키를 실제로 요청할지는 호출자가 정한다. */
export type SectionTier = "free" | "paid";

export interface SectionSpec {
  /**
   * 이 섹션 스키마의 버전. DB schema_version 컬럼에 기록된다.
   * shape 을 바꿀 때만이 아니라, 프롬프트 의미가 바뀌어 옛 캐시를 버려야 할 때도 올린다 —
   * 캐시는 이 값이 다를 때만 무효화되므로(store.ts:decodeSections), 버전을 안 올리면
   * 옛 프롬프트로 생성된 서술이 영원히 재사용된다.
   */
  version: number;
  tier: SectionTier;
  /**
   * content 의 유일한 shape 정의. 타입·LLM 스키마·런타임 검증이 전부 여기서 나온다.
   *
   * locale 을 받는 팩토리인 이유: 제목 글자수 상한이 한국어 기준이라 언어 배율을
   * 곱해야 한다(primitives.ts). 길이 제약이 없는 섹션도 같은 모양이다.
   */
  schema: (locale: Locale) => z.ZodType;
  /** 이 섹션만 재생성할 때 LLM 에 줄 지시문 */
  prompt: string;
  /**
   * 문체를 잡아주는 짧은 예시(JSON 한 조각), 네 언어(examples.ts — 스펙 §3.3 결정 B).
   * `Record<Locale, …>` 이라 한 언어가 빠지면 컴파일 에러다. 한 섹션의 네 벌을 나란히
   * 두려고 파일을 뺐다 — 지시문을 고칠 때 EXAMPLES.<key> 도 함께 본다.
   *
   * ⚠️ 예시도 시스템 프롬프트 규칙을 지켜야 한다 — 숫자·연도·나이를 쓰면
   * "쓰지 말라"는 규칙보다 예시가 이긴다. 그 언어 스키마도 통과해야 한다(registry.test.ts).
   */
  example: Record<Locale, string>;
  /**
   * 화면 머리말. 번호는 여기 없다 — 아래 SECTIONS 의 선언 순서에서 나온다
   * (derive.ts: sectionHeading). 잠금 목록도 같은 자리에서 파생되므로
   * 화면과 잠금이 어긋날 수 없다.
   */
  heading: { category: string; title: string };
}

const shortList = (min: number, max: number) => z.array(z.string().min(1)).min(min).max(max);

/**
 * 해석 섹션의 유일한 정의. section_key = 이 객체의 키.
 *
 * ⚠️ **선언 순서 = 화면 순서 = 섹션 번호다.** SECTION_KEYS 가 Object.keys 로
 * 이 순서를 그대로 쓰고, sectionHeading 이 그 인덱스로 "01"…을 만든다.
 * 순서를 바꾸면 화면 번호와 잠금 목록이 함께 움직인다 — 한쪽만 고칠 자리가 없다.
 *
 * 계산값(원국·오행·신강약)은 여기 없다. LLM 서술만 담고,
 * 숫자는 조립 단계에서 SajuAnalysis 로 채운다 — LLM 이 숫자를 지어내지 못하게 하려고.
 */
export const SECTIONS = {
  overview: {
    version: 3,
    tier: "free",
    // traits 하나가 히어로 키워드 칩과 01 카드 양쪽을 채운다. 두 섹션으로
    // 나뉘어 있던 시절엔 호출이 따로 나가 칩과 카드가 어긋났다.
    schema: (locale: Locale) =>
      z
        .object({
          headline: z.string().min(1),
          summary: z.string().min(1),
          traits: z.array(TraitNote(locale)).length(4),
        })
        .strict(),
    // basis 는 사주 용어를 쓰는 유일한 자리다. 시스템 프롬프트의 "용어 금지"에
    // 대한 명시적 예외라, 이 지시문을 지우면 리포트 전체에서 용어가 사라진다.
    prompt: [
      "타고난 기질 전체를 한 줄 헤드라인(headline)과 3~4문장 요약(summary)으로 정리하고,",
      "성향을 대표하는 서로 겹치지 않는 관점 4개를 traits 로 써라.",
      "",
      // 헤드라인은 대비 문형("A지만 B인 사람")으로 나오는데, 문형만 흉내내고 대비축을
      // 놓친 문장이 자주 나왔다 — "속은 여리고 단단하지만, 상황을 재빨리 읽는 사람"
      // 처럼 A 안에 반대말을 몰아넣으면 지만 앞뒤가 대비가 아니게 되어 모순으로 읽힌다.
      "headline 에 대비를 쓸 때는 대비되는 축을 하나만 잡고, 그 축의 양쪽을 앞뒤에 나눠 놓아라.",
      "- 축은 겉모습과 속마음, 평소와 결정적인 순간, 남에게 맞추는 면과 자기 기준 중 하나를 고른다.",
      '- 앞부분 안에 서로 반대되는 말을 겹쳐 넣지 마라. "속은 여리고 단단하지만" 처럼 한쪽에 양극단을 몰아넣으면 대비가 무너져 모순으로 읽힌다.',
      "- 뒷부분은 앞부분을 뒤집는 말이어야 한다. 앞과 무관한 능력·행동을 뒤에 놓지 마라.",
      '- 반대되는 두 성질을 함께 쓰고 싶으면 대비 대신 인과로 이어라 — "여린 만큼 남의 기색을 빨리 읽는" 처럼 하나가 다른 하나의 이유가 되게 쓴다.',
      '- 좋은 예: "겉으로는 무던해 보이지만, 한번 정한 기준은 좀처럼 굽히지 않는 사람" / "평소엔 한발 물러서 있다가, 결정적인 순간에 판을 정리하는 사람"',
      '- 나쁜 예: "속은 여리고 단단하지만, 상황을 재빨리 읽고 기준을 세우는 사람" (앞에 반대말이 겹쳐 있고, 뒤가 앞을 뒤집지 않는다)',
      "",
      "각 trait 은 세 부분이다.",
      "- title: 그 관점을 한눈에 보여주는 짧은 말. 그대로 키워드로 노출되므로 사주 용어를 쓰지 말고, 성격을 바로 알아볼 수 있는 말로 짧게 쓴다. 스무 자를 넘기지 마라.",
      "- body: 그 성향이 일상에서 어떻게 드러나는지 2~3문장. 여기서도 사주 용어를 쓰지 마라.",
      '- basis: 그 성향의 사주 근거 한 문장. 이 필드에서만 사주 용어를 써도 된다 — 일간·십성·오행을 자연스럽게 녹이되 나열하거나 강의하지 마라. body 뒤에 이어붙여 읽어도 말이 되도록 "~해서 그래요", "~라 그래요" 처럼 앞 문장을 받는 종결로 쓴다.',
    ].join("\n"),
    example: EXAMPLES.overview,
    heading: { category: "핵심 성향", title: "이렇게 보이는 데는 이유가 있어요" },
  },

  outerVsInner: {
    version: 2,
    tier: "free",
    schema: (_locale: Locale) =>
      z.object({ outward: z.string().min(1), inner: z.string().min(1) }).strict(),
    prompt:
      "남에게 보이는 모습(outward)과 속마음(inner)의 차이를 각각 2~3문장으로 대비시켜 써라.",
    example: EXAMPLES.outerVsInner,
    heading: { category: "겉과 속", title: "남이 보는 나 vs 실제 내면" },
  },

  strengths: {
    version: 2,
    tier: "free",
    schema: (locale: Locale) => z.array(TitledText(locale)).min(2).max(4),
    prompt: "강점을 2~4개, 각각 제목과 1~2문장 본문으로 써라. 제목은 서술형 문장으로.",
    example: EXAMPLES.strengths,
    heading: { category: "타고난 강점", title: "이런 순간에 빛나요" },
  },

  cautions: {
    version: 2,
    tier: "free",
    schema: (_locale: Locale) =>
      z.object({ items: shortList(2, 4), tip: z.string().min(1) }).strict(),
    prompt:
      "주의할 점을 2~4개 각각 두세 문장으로 쓰고, 이를 보완할 실천 팁(tip)을 한 문단으로 덧붙여라.",
    example: EXAMPLES.cautions,
    heading: { category: "주의할 패턴", title: "나도 모르게 반복하는 것들" },
  },

  emotion: {
    version: 2,
    tier: "paid",
    schema: (locale: Locale) => z.array(LabeledText(locale)).min(2).max(4),
    prompt:
      "감정 패턴을 2~4개 항목으로 나눠라. label 은 상황(예: 스트레스가 쌓이는 상황), body 는 그 상황에서의 반응을 2~3문장으로.",
    example: EXAMPLES.emotion,
    heading: { category: "감정과 스트레스", title: "힘들 때 이런 패턴이 나타나요" },
  },

  decisions: {
    // 2 로 올린 이유: venturing 축의 라벨·지시문이 "착수 절차" 에서 "감수하는 위험의
    // 크기" 로 바뀌었다(키 이름도 starting → venturing). 07 과 겹쳐 있던 옛 서술을
    // 그대로 재사용하면 고친 의미가 화면에 영영 안 나온다.
    version: 2,
    tier: "paid",
    heading: { category: "선택과 결정", title: "중요한 순간, 나는 어떻게 움직일까" },
    schema: (_locale: Locale) => axisSchema(DECISION_AXES),
    // 축을 스키마로 고정한 섹션이다 — 지시문은 각 칸에 "무엇을" 쓸지만 정한다.
    prompt: [
      `중요한 순간에 어떻게 움직이는지를 ${axisCountWord(DECISION_AXES)} 국면으로 나눠 각각 2~3문장으로 써라.`,
      "",
      ...axisPromptLines(DECISION_AXES, {
        deciding: "정보를 얼마나 모으고 얼마나 빨리 정하는지, 무엇을 기준으로 삼는지",
        venturing:
          "걸 수 있는 몫의 크기. 한 번에 크게 거는 쪽인지, 잃어도 괜찮은 만큼만 걸고 결과를 보고 늘리는 쪽인지. 실패했을 때 감당할 수 있는 선을 어디에 두는지도 함께 써라",
        unsure: "혼자 생각을 반복하는 쪽인지 남에게 의견을 구하는 쪽인지, 무엇이 있으면 결정이 빨라지는지",
        afterDeciding: "주변에서 다른 이야기가 나올 때 번복하는 편인지 밀고 가는 편인지",
      }),
      "",
      "성격을 형용사로 요약하지 말고, 그 순간에 실제로 무엇을 하는지 행동으로 써라.",
      '- 좋은 예: "선택지가 많아질수록 결정을 미루고, 주변 사람의 반응을 한 번씩 확인한 뒤에 움직여요."',
      '- 나쁜 예: "부드럽지만 자기 기준이 뚜렷한 편이에요." (성격 요약일 뿐, 무엇을 하는지가 없다)',
      "계획을 세워 놓고 들어가는지, 일을 어떤 순서와 리듬으로 풀어가는지는 쓰지 마라 — 그건 다른 섹션이 다룬다.",
      `국면마다 다른 행동을 써라. ${axisCountWord(DECISION_AXES)} 칸이 같은 이야기의 말바꿈이 되면 안 된다.`,
    ].join("\n"),
    example: EXAMPLES.decisions,
  },

  workStyle: {
    // 2 로 올린 이유: starting 힌트가 "계획 대 즉시 착수" 로 좁혀졌고, 위험 감수를
    // 06 으로 넘기는 금지 줄이 붙었다. 옛 캐시에는 06 과 겹친 서술이 들어 있다.
    version: 2,
    tier: "paid",
    heading: { category: "일하는 방식", title: "일할 때 드러나는 나만의 리듬" },
    schema: (_locale: Locale) => axisSchema(WORK_AXES),
    prompt: [
      `일할 때의 리듬을 ${axisCountWord(WORK_AXES)} 국면으로 나눠 각각 2~3문장으로 써라.`,
      "",
      ...axisPromptLines(WORK_AXES, {
        starting:
          "목표가 얼마나 뚜렷해야 손이 움직이는지. 무엇을 만들지 그려 놓고 들어가는 쪽인지, 일단 손부터 대고 하면서 방향을 잡는 쪽인지. 일이 클지 작을지가 아니라 시작 전에 무엇이 정해져 있어야 하는지를 써라",
        progressing: "한 번에 몰아치는지 하나씩 쌓는지, 디테일부터 보는지 전체 그림부터 보는지",
        collaborating: "주도·조율·지원 중 어느 자리가 편한지, 의견이 갈리거나 역할을 나눌 때 어떻게 하는지",
        troubled: "문제가 터졌을 때 먼저 하는 행동, 압박을 받을 때 달라지는 점",
        performing: "어떤 목표와 보상에서 힘이 나는지, 결과에서 만족을 얻는지 과정에서 얻는지",
      }),
      "",
      "성격을 형용사로 요약하지 말고, 그 국면에서 실제로 무엇을 하는지 행동으로 써라.",
      "특정 직업·직무를 지목하지 마라 — 그건 다른 섹션이 다룬다.",
      "얼마나 큰 위험을 감수하는지, 무엇을 기준으로 결정을 내리는지는 쓰지 마라 — 그건 다른 섹션이 다룬다.",
      `국면마다 다른 행동을 써라. ${axisCountWord(WORK_AXES)} 칸이 같은 이야기의 말바꿈이 되면 안 된다.`,
    ].join("\n"),
    example: EXAMPLES.workStyle,
  },

  environment: {
    version: 3,
    tier: "paid",
    heading: { category: "잘 맞는 환경", title: "능력이 잘 드러나는 조건" },
    schema: (_locale: Locale) =>
      z
        .object({
          energizing: shortList(3, 4),
          draining: shortList(3, 4),
          summary: z.string().min(1),
          emphasis: z.string().min(1),
          roles: shortList(3, 5),
          roleNote: z.string().min(1),
        })
        .strict(),
    prompt: [
      "능력이 잘 드러나는 조건을 두 갈래로 나눠라. energizing 은 힘이 나는 조건, draining 은 기운이 빠지는 조건을 각각 3~4개, 한 문장 이내의 짧은 구절로 쓴다.",
      "성격 묘사가 아니라 일하는 방식·조직 문화·일정처럼 밖에서 알아볼 수 있는 조건으로 써라.",
      "이어서 전체 요약(summary)과 한 줄 강조(emphasis)를 덧붙여라.",
      "",
      "마지막으로 강점이 드러나는 역할·직무 예시(roles)를 3~5개 쓰고, 왜 그 자리가 맞는지 한 문장(roleNote)을 덧붙여라.",
      "- roles 는 자격이나 면허가 필요한 직업명 대신, 하는 일의 성격이 드러나는 짧은 말로 쓴다.",
      '- 좋은 예: "기획", "리서치", "팀 안의 조율자", "혼자 깊게 파는 전문 영역"',
      '- 나쁜 예: "의사", "변호사", "대기업 인사팀" (자격·소속을 지목한다)',
      "- 직업을 정해 주는 말이 아니라 예시라는 게 문장에서 드러나야 한다. roleNote 는 그 자리들이 왜 맞는지를 설명하지, 그 일을 하라고 권하지 않는다.",
    ].join("\n"),
    // emphasis 가 summary 안에 그대로 들어 있는 예시다 — 화면이 부분 문자열로 찾는다.
    example: EXAMPLES.environment,
  },

  relating: {
    version: 2,
    tier: "paid",
    schema: (locale: Locale) => z.array(KeyValue(locale)).min(3).max(6),
    prompt:
      "관계를 맺는 방식을 3~6개 항목으로 정리하라. label 은 관점, value 는 한 문장 이내의 짧은 값.",
    example: EXAMPLES.relating,
    heading: { category: "사람을 대하는 방식", title: "관계에서의 나" },
  },

  love: {
    version: 2,
    tier: "paid",
    schema: (locale: Locale) => z.array(LabeledText(locale)).min(2).max(4),
    prompt: "연애에서의 성향을 2~4개 항목으로. label 은 국면, body 는 2~3문장.",
    example: EXAMPLES.love,
    heading: { category: "연애와 관계", title: "연애할 때 반복되는 관계 패턴" },
  },

  compatibility: {
    version: 2,
    tier: "paid",
    schema: (_locale: Locale) =>
      z.object({ good: shortList(2, 4), clash: shortList(2, 4) }).strict(),
    prompt:
      "잘 맞는 상대 유형(good)과 부딪히기 쉬운 유형(clash)을 각각 2~4개, 한 문장씩 써라.",
    example: EXAMPLES.compatibility,
    heading: { category: "궁합", title: "당신과 잘 맞는 사람의 특징" },
  },

  wealth: {
    version: 2,
    tier: "paid",
    schema: (locale: Locale) =>
      z
        .object({
          points: z.array(LabeledText(locale)).min(2).max(4),
          summary: z.string().min(1),
          emphasis: z.string().min(1),
        })
        .strict(),
    prompt:
      "재물 성향을 points 2~4개(label + 2~3문장 body)로 쓰고, 전체 요약(summary)과 한 줄 강조(emphasis)를 덧붙여라.",
    // emphasis 가 summary 안에 그대로 들어 있는 예시다 — 화면이 부분 문자열로 찾는다.
    example: EXAMPLES.wealth,
    heading: { category: "재물", title: "돈이 모이는 방식과 새어나가는 지점" },
  },

  playbook: {
    // 2 로 올린 이유: title 에 스무 자 상한이 스키마로 붙었고(옛 캐시에는 상한을
    // 넘긴 제목이 들어 있을 수 있다), 주의할 패턴 섹션과 겹치지 말라는 금지 줄이 붙었다.
    version: 2,
    tier: "paid",
    heading: { category: "나를 잘 쓰는 법", title: "내 성향을 내 편으로 만드는 방법" },
    // 마지막 섹션이라 카드 4장이 화면을 닫는 모양을 잡는다. length(4) 는
    // llmInputSchema 를 통해 minItems/maxItems 4 로 tool 스키마에 실린다.
    schema: (locale: Locale) => z.array(ShortTitledText(locale)).length(4),
    prompt: [
      "앞의 성향을 실제로 써먹는 방법을 정확히 4개 써라.",
      "- title: 무엇을 할지 한눈에 보이는 짧은 실천 문장. '~하기' 로 끝낸다. 스무 자를 넘기지 마라.",
      "- body: 왜 이 사람에게 그게 필요한지 2~3문장. 어떤 성향 때문에 그런지가 드러나야 한다.",
      "",
      "누구에게나 통하는 일반적인 자기계발 조언을 쓰지 마라. [사실] 블록에서 나온 이 사람의 성향을 근거로 써라.",
      "고치라는 훈계로 쓰지 마라 — 이미 가진 성향을 유리하게 쓰는 방법으로 쓴다.",
      '- 좋은 예: "충분히 살피는 건 강점이지만 선택지가 계속 열려 있으면 생각도 계속 길어져요."',
      '- 나쁜 예: "우유부단한 성격을 고쳐야 해요." (강점을 결함으로 뒤집었다)',
      "말투나 감정 표현을 이렇게 바꿔 보라는 조언은 쓰지 마라 — 약한 고리를 메우는 습관은 앞의 주의할 패턴 섹션이 이미 다룬다. 여기서는 이미 잘 되는 힘을 어떤 자리에 어떤 순서로 놓으면 더 크게 쓰이는지, 환경과 순서를 바꾸는 방법으로 써라.",
      "네 항목이 서로 다른 상황을 다뤄야 한다. 같은 조언의 말바꿈을 늘어놓지 마라.",
    ].join("\n"),
    example: EXAMPLES.playbook,
  },
} as const satisfies Record<string, SectionSpec>;
