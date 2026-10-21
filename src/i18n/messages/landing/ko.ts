/**
 * 랜딩(src/app/[locale]/page.tsx 와 _components) 의 문구.
 *
 * `preview` 는 가상의 인물 "지우" 의 샘플 리포트다 — 번역이 아니라 그 언어에서 자연스러운
 * 샘플이면 된다 (스크린리더에는 숨겨진다).
 */
export const ko = {
  hero: {
    badge: "사주를, 나를 이해하는 언어로",
    title1: "당신은",
    title2: "어떤 사람인가요?",
    lead: "한 번에 다 알 필요는 없어요. 알고 싶은 것부터 하나씩.",
    /** "내 캐릭터는 무료. 더 깊이 보고 싶은 것만 개당 1,000원." 의 조각. */
    /** 조각 사이 공백은 사전이 가진다 — ja·zh 는 띄어 쓰지 않는다. */
    pricing: { before: "내 캐릭터는 ", free: "무료", middle: ". 더 깊이 보고 싶은 것만 ", after: "." },
    perTicket: (price: string) => `개당 ${price}`,
    ctaNew: "내 리포트 만들기",
    ctaMine: "내 리포트 보기",
    welcomeBack: (name: string) => `${name}님, 다시 오셨네요 — 지난 사주가 저장되어 있어요.`,
  },
  preview: {
    meta: "지우 · 양력 1993.06.14 04:30 · 갑자일주",
    headline: "겉으로는 조용하지만, 자신만의 기준과 승부욕이 강한 사람",
    sub: "사람들과 잘 어울리지만, 혼자 생각을 정리하는 시간이 꼭 필요한 타입.",
    chips: ["신중한 관찰자", "독립적인 판단", "강한 책임감"] as readonly [string, string, string],
    sectionNo: "01 · 핵심 성향",
    sectionTitle: "이렇게 보이는 데는 이유가 있어요",
    noteTitle: "신중한 관찰자",
    noteBody:
      "갑목 일간이 자수(子) 위에 앉은 구조라, 움직이기 전에 상황을 오래 들여다봅니다. 말보다 판단이 앞서는 이유예요.",
  },
  character: {
    title1: "60가지 중,",
    title2: "나를 닮은 한 장",
    body: "태어난 날을 기준으로 만들어지는 60가지 기본 조합을 프로젝트 사주의 언어로 풀어냅니다. 내가 가진 기질과 강점, 놓치기 쉬운 면까지 한 장에 담았어요.",
    cta: "내 캐릭터 확인하기",
  },
  cardStack: {
    oneOf: (n: number) => `${n}가지 중 한 장`,
  },
  menu: {
    title: (price: string) => `무료로 시작해서, 하나씩 ${price}`,
    lead: "캐릭터는 무료. 구독도 패키지도 없이, 알고 싶은 것만 하나씩 열어보세요.",
    note: "열어본 내용은 언제든 다시 보실 수 있어요.",
  },
  catalog: {
    character: { title: "내 캐릭터", desc: "60가지 중 나는 어떤 사람인지." },
    full_report: {
      title: "성향 리포트",
      desc: "기질과 사고방식, 강점과 성장 포인트. 결정하는 방식과 잘 맞는 환경까지 한 번에 열려요.",
    },
    compatibility: { title: "두 사람 궁합", desc: "한 관계를 자세히 들여다봅니다." },
    consultation: {
      title: "고민상담",
      desc: "내 사주를 바탕으로, 지금 마음에 걸리는 이야기를 나눠보세요.",
    },
    yearly_flow: {
      title: "한 해의 흐름",
      desc: "궁금한 해를 골라, 그해의 큰 흐름부터 달마다 달라지는 변화까지.",
    },
  },
  trust: {
    title: "해석의 기준",
    lead: "계산은 정확하게, 해석은 쉽게.",
    badges: [
      { title: "전통 명리학 기반", desc: "오래 이어진 명리의 구조를 바탕으로 봅니다." },
      { title: "정확한 만세력 계산", desc: "출생 정보를 기준에 맞게 정확히 계산합니다." },
      { title: "근거를 따라가는 해석", desc: "결론만 던지지 않고, 왜 그렇게 읽는지 함께 보여줍니다." },
    ] as readonly [{ title: string; desc: string }, { title: string; desc: string }, { title: string; desc: string }],
  },
  footer: {
    title1: "나를 알아가는",
    title2: "첫 걸음부터",
    lead: "생년월일만 입력하면 내 캐릭터부터 확인할 수 있어요. 무료입니다.",
    ctaNew: "시작하기",
    ctaMine: "내 사주 보기",
    company: {
      ceo: "대표",
      registration: "사업자등록번호",
      mailOrder: "통신판매업신고",
      phone: "전화",
      contact: "문의",
    },
    tagline: "사주를, 나를 이해하는 언어로.",
  },
  nav: {
    login: "로그인",
    start: "시작하기",
    mySaju: "내 사주 보기",
  },
};
