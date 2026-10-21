// /report 데모 화면이 그리는 샘플. 문구는 프롬프트(sections/registry.ts)가 뽑아낼
// 결과와 같은 규칙을 따른다 — traits 의 basis 와 evidence(근거 차트)에서만 사주
// 용어를 쓰고, 나머지는 용어 없이 쉬운 말로 쓴다.

import type { ReportContent } from "./report-content";
import type { Locale } from "@/i18n/locales";
import { formatDate, formatTime } from "@/i18n/format";
import { t as common } from "@/i18n/messages/common";
import { ELEMENT_ORDER, elementName, strengthName } from "@/i18n/messages/saju";
import { t } from "@/i18n/messages/report";

export const sampleReport: ReportContent = {
  meta: { name: "홍길동", birthLine: "양력 1990.02.20 04:30 · 갑자일주" },
  headline: "겉으로는 차분하지만, 자신만의 기준과 승부욕이 강한 사람",
  summary: "사람들과 잘 어울리지만, 혼자 생각을 정리하는 시간이 꼭 필요한 타입이에요.",
  personality: [
    {
      title: "신중한 관찰자",
      body: "상황을 먼저 파악한 뒤 움직여요. 말보다 판단이 앞서는 이유예요.",
      basis: "일간 갑목이 인월의 단단한 뿌리 위에 서 있어서 그래요.",
    },
    {
      title: "독립적인 판단",
      body: "남의 의견은 듣지만, 최종 결정은 스스로 내려야 마음이 편한 편이에요.",
      basis: "비견이 둘이라 자기 기준이 뚜렷하게 서 있어서 그래요.",
    },
    {
      title: "오래 밀고 나감",
      body: "방향이 정해지면 쉽게 흔들리지 않아요. 다만 방향을 정하기까지가 오래 걸리죠.",
      basis: "정인이 일간을 꾸준히 받쳐주는 구조라 그래요.",
    },
    {
      title: "느린 속마음",
      body: "마음을 여는 데 시간이 걸려요. 가까워진 뒤에야 진짜 이야기가 나오는 편이에요.",
      basis: "일지의 기운이 안으로 갈무리되는 자리라 그래요.",
    },
  ],
  evidence: {
    pillars: [
      { slot: "hour", stem: { char: "丙", reading: "병", element: "fire", tenGod: "식신" }, branch: { char: "寅", reading: "인", element: "wood", tenGod: "비견" } },
      { slot: "day", isDayMaster: true, stem: { char: "甲", reading: "갑", element: "wood", tenGod: "일간 · 我" }, branch: { char: "子", reading: "자", element: "water", tenGod: "정인" } },
      { slot: "month", stem: { char: "戊", reading: "무", element: "earth", tenGod: "편재" }, branch: { char: "寅", reading: "인", element: "wood", tenGod: "비견" } },
      { slot: "year", stem: { char: "庚", reading: "경", element: "metal", tenGod: "편관" }, branch: { char: "午", reading: "오", element: "fire", tenGod: "상관" } },
    ],
    elements: [
      { element: "wood", name: "목", count: 3, max: 3 },
      { element: "fire", name: "화", count: 2, max: 3 },
      { element: "earth", name: "토", count: 1, max: 3 },
      { element: "metal", name: "금", count: 1, max: 3 },
      { element: "water", name: "수", count: 1, max: 3 },
    ],
    yinYang: { yang: 5, yin: 3 },
    strength: { level: "신강", percent: 62 },
    tags: [
      { label: "비견 ×2", tone: "neutral" }, { label: "식신", tone: "neutral" },
      { label: "편재", tone: "neutral" }, { label: "편관", tone: "neutral" },
      { label: "정인", tone: "neutral" }, { label: "상관", tone: "neutral" },
      { label: "용신 · 금 金", tone: "metal" }, { label: "희신 · 화 火", tone: "fire" },
      { label: "역마살", tone: "accent" }, { label: "화개살", tone: "accent" },
    ],
    daeunStrip: [
      { gan: "甲申", age: "12–21세" }, { gan: "乙酉", age: "22–31세" },
      { gan: "丙戌", age: "32–41세", now: true }, { gan: "丁亥", age: "42–51세" },
      { gan: "戊子", age: "52–61세" }, { gan: "己丑", age: "62–71세" },
    ],
    // 실제 화면과 같은 문구를 쓴다. 여기 문자열을 따로 두면 둘이 조용히 어긋난다.
    disclaimer: t("ko").chart.disclaimer,
  },
  outerVsInner: {
    outward: "침착하고 단단한 사람. 감정 기복이 적고, 맡은 일은 조용히 끝까지 해내는 믿음직한 인상을 줘요.",
    inner: "관계와 선택을 오래 고민하는 편. 결정 전에 수많은 경우의 수를 혼자 돌려보느라, 겉보다 속이 훨씬 바빠요.",
  },
  strengths: [
    { title: "복잡한 상황의 핵심을 빠르게 파악해요", body: "회의가 산으로 갈 때 \"그래서 결정할 건 이거죠\"라고 정리하는 쪽이에요." },
    { title: "쉽게 흔들리지 않고 끝까지 책임져요", body: "중간에 상황이 나빠져도 맡은 몫은 마무리하고 나오는 타입이에요." },
    { title: "사람의 분위기와 감정을 잘 읽어요", body: "말하지 않아도 상대의 컨디션 변화를 먼저 알아차리는 경우가 많아요." },
  ],
  cautions: [
    "충분히 잘하고 있어도 스스로 만족하지 못할 수 있어요. 기준이 늘 자기 자신이라, 남의 인정이 와도 잘 안 쌓여요.",
    "싫은 것을 바로 말하지 않고 참다가, 어느 순간 한 번에 거리를 두는 경향이 있어요. 상대는 이유를 모른 채 멀어졌다고 느낄 수 있어요.",
  ],
  cautionTip: "완벽하게 정리된 뒤 말하려 하기보다, 생각이 절반쯤 정리됐을 때 먼저 표현해 보세요. 관계도 일도 훨씬 가벼워져요.",
  emotion: [
    { label: "스트레스가 쌓이는 상황", body: "내 뜻대로 할 수 없는 상황이 계속될 때. 특히 결정권 없이 책임만 지는 구조에서 크게 소모돼요." },
    { label: "감정을 처리하는 방식", body: "즉시 표현하기보다 일단 안으로 접어두는 편. 정리가 끝난 뒤에야 담담하게 말로 꺼내요." },
    { label: "회복에 필요한 환경", body: "혼자 생각을 정리할 시간과 명확한 선택권. 이 둘이 주어지면 회복이 빠른 편이에요." },
    { label: "힘들 때 보이는 신호", body: "말수가 줄고 약속을 미뤄요. 연락이 뜸해지면 화난 게 아니라 정리 중일 가능성이 높아요." },
  ],
  decisions: {
    deciding: "바로 답을 내기보다 주변 상황과 다른 사람의 반응을 충분히 살펴본 뒤 움직이는 편이에요. 선택지가 많아질수록 생각하는 시간이 길어지지만, 한번 자기 안에서 선을 정하고 나면 의외로 쉽게 바꾸지 않아요.",
    venturing: "한 번에 크게 걸기보다 잃어도 괜찮은 만큼만 먼저 걸어 보는 쪽이에요. 그게 되는 걸 확인한 뒤에야 거는 몫을 늘려요.",
    unsure: "혼자 생각을 반복하기보다 믿을 만한 사람에게 의견을 구했을 때 결정이 빨라지는 편이에요.",
    afterDeciding: "주변에서 다른 이야기가 나오더라도 충분히 고민해서 내린 결정이라면 자기 방식대로 밀고 가려는 힘이 있어요.",
  },
  workStyle: {
    starting: "무엇을 만들지 그림이 서야 손이 움직이는 편이에요. 목표가 흐릿한 채로 시작하면 중간에 방향을 다시 잡느라 시간이 더 걸려요.",
    progressing: "몰아쳐서 한 번에 끝내기보다 매일 조금씩 쌓아 올리는 쪽이에요. 전체 구조를 먼저 잡고 세부는 나중에 채워요.",
    collaborating: "먼저 나서기보다 사이를 맞추는 자리가 편해요. 의견이 갈리면 각자 원하는 바를 정리해 보여주는 방식으로 풀어요.",
    troubled: "급하게 손대기보다 어디서 어긋났는지부터 찾아요. 다만 원인을 다 밝히려다 대응이 늦어질 때가 있어요.",
    performing: "눈에 보이는 결과가 남는 일에서 힘이 나요. 과정만 길고 결과가 흐릿한 일에서는 동력이 빨리 떨어져요.",
  },
  relating: [
    { label: "처음 만날 때", value: "거리를 두고 관찰부터. 먼저 다가가기보다 상대를 파악한 뒤 마음을 열어요." },
    { label: "가까워지는 방식", value: "한 번에 훅 가까워지기보다, 신뢰가 쌓일 때마다 한 단계씩 깊어져요." },
    { label: "신뢰의 기준", value: "말보다 행동의 일관성. 약속을 지키는 사람에게만 속마음을 보여줘요." },
    { label: "갈등이 생기면", value: "그 자리에서 부딪히기보다 시간을 두고 정리한 뒤 대화를 시도해요." },
    { label: "애정 표현", value: "말보다 챙김으로. 기억해뒀다가 필요한 걸 먼저 해주는 방식이에요." },
  ],
  environment: {
    energizing: [
      "방법은 맡기고 결과로 평가하는 팀",
      "혼자 깊게 파고들 시간이 확보되는 일정",
      "전문성이 쌓이면 역할이 커지는 구조",
      "갈등을 대화로 정리하는 조직 문화",
    ],
    draining: [
      "과정을 자주 보고해야 하는 관리 방식",
      "방향이 수시로 뒤집히는 프로젝트",
      "즉흥적인 판단과 즉답을 요구하는 회의",
      "감정으로 압박이 오는 상하 관계",
    ],
    summary: "정해진 방식만 반복하는 환경보다, 스스로 판단하고 개선할 여지가 있는 환경에서 능력이 잘 드러나요.",
    emphasis: "스스로 판단하고 개선할 여지가 있는 환경",
    roles: ["기획", "리서치", "혼자 깊게 파는 전문 영역", "팀 안의 조율자"],
    roleNote: "방법을 스스로 정할 여지가 큰 자리일수록 강점이 잘 보이는 편이에요. 자격이나 직업명보다 이런 성격의 일을 기준으로 보는 게 잘 맞아요.",
  },
  love: [
    { label: "관계가 시작될 때", body: "호감이 있어도 먼저 표현하지 않는 편. 상대가 다가와야 마음을 확인하고 움직여요." },
    { label: "깊어지는 과정", body: "천천히, 그러나 한번 마음을 열면 오래 가요. 얕은 만남을 여러 번 하기보다 깊은 관계 하나를 택하는 유형이에요." },
    { label: "반복되는 갈등 지점", body: "서운함을 말하지 않고 쌓아두다 한 번에 터지는 패턴. 상대는 갑작스럽다고 느끼기 쉬워요." },
    { label: "관계가 끝난 뒤", body: "미련을 오래 두기보다 스스로 정리한 뒤 깔끔하게 끝내요. 다만 정리까지의 시간이 긴 편이에요." },
  ],
  compatibility: {
    good: ["말과 행동이 일치하고 약속을 지키는 사람", "혼자만의 시간을 존중해 주는 사람", "감정보다 대화로 갈등을 푸는 사람"],
    clash: ["즉흥적으로 계획을 바꾸는 사람", "감정을 즉시 표출하고 즉답을 요구하는 사람", "사생활의 경계를 자주 넘는 사람"],
  },
  wealth: {
    points: [
      { label: "돈이 모이는 방식", body: "한 번에 크게 벌기보다 꾸준히 쌓는 구조가 맞아요. 전문성이 깊어질수록 수입이 계단식으로 올라가는 흐름이에요." },
      { label: "새어나가는 지점", body: "평소엔 아끼다가 스트레스가 쌓였을 때 한 번에 크게 쓰는 패턴. 지출의 총량보다 타이밍이 문제예요." },
    ],
    summary: "투자는 단기 매매보다 긴 호흡의 적립식이 타고난 성향과 잘 맞아요.",
    emphasis: "긴 호흡의 적립식",
  },
  playbook: [
    {
      title: "결정에는 마감 시간을 만들어두기",
      body: "충분히 살피는 건 강점이지만 선택지가 계속 열려 있으면 생각도 계속 길어져요. 중요한 결정일수록 언제까지 정한다는 선을 먼저 만들어두는 게 좋아요.",
    },
    {
      title: "부탁보다 내 일정부터 확인하기",
      body: "상대에게 먼저 맞추는 습관 때문에 내 몫의 시간이 쉽게 줄어들어요. 바로 대답하기보다 내 일정부터 확인하는 작은 습관이 중심을 지켜줘요.",
    },
    {
      title: "혼자 버티기를 독립으로 여기지 않기",
      body: "혼자 끝까지 끌고 가는 힘이 있다 보니 같이 하는 선택지가 아예 안 떠오를 때가 있어요. 일을 맡을 때 어디까지 혼자 하고 어디부터 같이 할지를 미리 갈라 두면, 버티는 힘을 훨씬 오래 쓸 수 있어요.",
    },
    {
      title: "성과가 눈에 보이는 일을 가까이 두기",
      body: "결과가 흐릿한 일이 길어지면 동력이 빨리 떨어지는 편이에요. 짧게 끝나고 흔적이 남는 일을 사이사이에 두면 리듬이 유지돼요.",
    },
  ],
};

/**
 * 데모를 그 언어로. 본문(샘플 해석)은 한국어 샘플 그대로다 — 번역이 아니라 콘텐츠 창작이라
 * landing.preview 처럼 언어별 샘플을 쓰는 것은 P4 와 같이 본다(로드맵에 적는다). 여기서는
 * 계산값에서 오는 것만 바꾼다: 히어로 한 줄, 강약, 오행 이름, 면책 문구.
 */
export function sampleReportFor(locale: Locale): ReportContent {
  const m = t(locale);
  const cal = common(locale).terms.calendar;
  return {
    ...sampleReport,
    meta: {
      name: sampleReport.meta.name,
      birthLine: m.meta.birthLine({
        calendar: cal.solar,
        date: formatDate(locale, { y: 1990, m: 2, d: 20 }),
        leap: false,
        time: formatTime(locale, { h: 4, m: 30 }),
        dayPillar: m.meta.dayPillar({ korean: "갑자", hanja: "甲子" }),
      }),
    },
    evidence: {
      ...sampleReport.evidence,
      elements: sampleReport.evidence.elements.map((e) => ({
        ...e,
        name: elementName(locale, ELEMENT_ORDER[["wood", "fire", "earth", "metal", "water"].indexOf(e.element)]),
      })),
      strength: { ...sampleReport.evidence.strength, level: strengthName(locale, "신강") },
      disclaimer: m.chart.disclaimer,
    },
  };
}
