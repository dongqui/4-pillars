// @4-pillars/saju-core — 사주 원국 계산 및 분석
//
// manseryeok로 원국(사주팔자)을 구하고, 오행 분포·십성 분포·신강/신약·
// 용신/희신·대운을 자체 명리 로직으로 계산한다.

export { analyze, type SajuAnalysis } from "./analyze";
export {
  buildChart,
  buildPillars,
  type BirthInput,
  type Chart,
  type Gender,
  type Pillar,
  type Pillars,
  type PillarsInput,
} from "./chart";
export { isValidTimeZone, canonicalTimeZone } from "./time-zone";
export { distributeElements, type ElementDistribution } from "./elements";
export {
  elementProfile,
  elementProfileCopy,
  profileElements,
  type ElementProfile,
  type ElementProfileCopy,
  type ElementVerdict,
} from "./element-profile";
export {
  analyzeTenGods,
  type TenGodCell,
  type TenGodResult,
  type PillarPosition,
} from "./ten-gods";
export {
  scoreStrength,
  levelFromRatio,
  POSITION_WEIGHTS,
  STRENGTH_THRESHOLDS,
  type StrengthLevel,
  type StrengthScore,
} from "./strength";
export { selectYongsin, type Yongsin } from "./yongsin";
export {
  computeDaeun,
  type Daeun,
  type DaeunPeriod,
  type LuckDirection,
} from "./luck";
export { sewunPillars, type SewunYear } from "./sewun";

// 데이터·관계 (콘텐츠/리포트 엔진에서 재사용)
export {
  STEMS,
  STEM_ORDER,
  isStem,
  type Element,
  type Stem,
  type StemInfo,
  type YinYang,
} from "./data/stems";
export {
  BRANCHES,
  BRANCH_CHUNG,
  BRANCH_HAP,
  BRANCH_ORDER,
  isBranch,
  type Branch,
  type BranchInfo,
} from "./data/branches";
export {
  ELEMENTS,
  tenGod,
  tenGodGroup,
  elementGenerates,
  elementControls,
  generatedBy,
  controlledBy,
  type TenGod,
  type TenGodGroup,
} from "./data/relations";

// 지지 관계 — 쌍(충·형·해·파·원진·육합)과 집합(삼합·반합)을 가른 공용 모듈
export {
  pairRelations,
  setRelations,
  type PairKind,
  type SetKind,
  type SetRelation,
} from "./branch-relations";

// 캐릭터 — 일주 → 60캐릭터 매핑
export {
  ALL_CHARACTERS,
  characterById,
  characterFromBirth,
  characterFromChart,
  characterOf,
  type Character,
  type CharacterFamilyView,
  type CharacterInternal,
  type CharacterSceneView,
} from "./character";

// 관계 엔진 — 두 사람의 일주로 분류·배지 판정 (귀인지도)
export {
  BADGE_LABELS,
  RELATION_LABELS,
  branchElement,
  getRelation,
  type DayPillarInput,
  type Relation,
  type RelationBadge,
  type RelationKind,
  type RelationLabel,
} from "./relationship";

// 궁합 계산 — 두 원국에서 관계의 사실(일간 관계·십성·지지 관계·오행 합·나이차)만 뽑는다
export {
  analyzeSynastry,
  branchElementOf,
  type AgeGap,
  type BranchTie,
  type Synastry,
  type SynastrySide,
  type TieKind,
} from "./synastry";

// 캐릭터 데이터 (10 패밀리 × 60 일주)
export {
  BRANCH_PRINCIPLES,
  CHARACTER_COPY,
  CHARACTER_KEYS,
  FAMILIES,
  SEATS,
  characterBasis,
  characterSeatGroup,
  type CharacterCopy,
  type CharacterFamily,
  type CharacterKey,
  type CharacterSeat,
} from "./data/characters-60";

// 절기(대운/월령 계산에 사용)
export {
  MONTH_TERMS,
  solarTermDate,
  solarTermInstant,
  type CalendarTime,
} from "./astro/solar-term";

// 흐름(한 해의 흐름 서비스) — 명리 연도와 그 안의 구간
export { flowYearAt, flowYearOf, IPCHUN_LONGITUDE, type FlowYearPeriod } from "./flow/year";
export { monthTermsOf, type MonthTerm } from "./flow/months";
export { birthInstant, daeunSwitchIn, type DaeunSwitch } from "./flow/switch";

// 음력 윤달 판별
export { hasLeapMonth, getLeapMonth } from "./leap";
export { LEAP_MONTHS } from "./data/leap-months";
