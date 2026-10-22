/**
 * 홈(src/app/[locale]/home) 의 문구. ko 는 지금 화면 그대로.
 *
 * explore.* 의 가격은 catalog.featurePriceLabel 이 만든 문자열을 그대로 쓰고(P5),
 * 라벨("· 일부 무료")만 여기 둔다.
 */
export const ko = {
  meta: { title: "홈" },
  header: {
    /** common.tickets 와 같은 말 — common 후보. */
    tickets: (n: number) => `이용권 ${n}장`,
  },
  limit: "프로필이 가득 찼어요. 하나를 지우면 새로 저장할 수 있어요.",
  empty: {
    title: "아직 캐릭터가 없어요",
    desc: "생년월일시를 입력하면 예순 개의 캐릭터 중 한 장을 받아볼 수 있어요.",
    cta: "내 캐릭터 알아보기",
  },
  identity: {
    noCharacter: "캐릭터를 세울 수 없어요",
    addShort: "프로필",
    add: "프로필 추가",
    addNew: "새 프로필 추가",
    full: "프로필이 가득 찼어요",
    pickAria: "사주 고르기",
    deleteAria: (name: string) => `${name} 프로필 삭제`,
    cannotTitle: "이 프로필로는 캐릭터를 세울 수 없어요",
    cannotDesc: "저장된 생년월일이 계산 가능한 범위(1900~2050년)를 벗어났어요.",
  },
  remove: {
    title: (name: string) => `${name} 프로필을 지울까요?`,
    note: "목록에서 사라져요. 이 사주로 이미 본 궁합 결과는 남아요. 이용권을 써서 연 전체 리포트는 다시 열어야 해요. 되돌릴 수 없어요.",
    gone: "이미 지워진 프로필이에요. 새로고침해 주세요.",
    failed: "프로필을 지우지 못했어요. 잠시 후 다시 시도해 주세요.",
    offline: "연결이 끊겼어요. 다시 시도해 주세요.",
    cancel: "취소",
    confirm: "삭제",
    pending: "지우는 중...",
  },
  explore: {
    partlyFree: (price: string) => `${price} · 일부 무료`,
    free: "무료",
    report: {
      eyebrow: "나를 더 깊이",
      title: "리포트",
      desc: "기질과 사고방식, 감정의 결까지 더 깊이 살펴보세요.",
      cta: "리포트 보기 →",
    },
    flow: {
      eyebrow: "한 해의 나",
      title: "한 해의 흐름",
      desc: "궁금한 해를 골라, 그해의 큰 흐름부터 달마다 달라지는 변화까지.",
      cta: "흐름 보기 →",
    },
    consult: {
      eyebrow: "조금 더 묻고 싶을 때",
      title: "고민상담",
      desc: "내 사주를 바탕으로, 지금 마음에 걸리는 이야기를 나눠보세요.",
      cta: "상담 시작하기 →",
    },
    map: {
      eyebrow: "사람 사이의 나",
      title: "관계 지도",
      desc: "내 주변 사람들은 나에게 어떤 역할을 할까요?",
      cta: "사람 추가하기 →",
    },
    match: {
      eyebrow: "두 사람의 관계",
      title: "궁합",
      desc: "한 사람과 나의 관계를 자세히 살펴봐요.",
      cta: "궁합 보기 →",
    },
  },
};
