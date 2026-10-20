import type { Locale } from "@/i18n/locales";
import { resolveTimeZone } from "@/lib/countries";

/**
 * 지역 목록(대표 경도)이 있는 나라. 그 밖의 나라는 src/lib/countries.ts 의 전 세계 목록에서
 * 고르고 타임존만 쓴다(경도 보정 없음). 시장이 열리는 나라부터 여기에 지역 목록을 붙인다.
 */
export type RegionCountry = "KR" | "JP" | "US" | "CN";
export const REGION_COUNTRIES: RegionCountry[] = ["KR", "JP", "US", "CN"];

export function isRegionCountry(v: string): v is RegionCountry {
  return (REGION_COUNTRIES as string[]).includes(v);
}

/** 언어 → 출생지 기본 국가. 퍼널과 궁합 폼이 국가를 미리 고르는 데 쓴다. */
export function localeToCountry(locale: Locale): RegionCountry {
  switch (locale) {
    case "ja":
      return "JP";
    case "en":
      return "US";
    case "zh":
      return "CN";
    default:
      return "KR";
  }
}

export interface Region {
  /** 안정적 식별자 */
  id: string;
  /** 한국어 라벨 */
  ko: string;
  /** 현지 표기 (한국은 한글, 일본은 일본어, 미국은 영어, 중국은 간체) */
  native: string;
  /** IANA 타임존 */
  tz: string;
  /** 대표 경도 (도청·현청·성도 소재지, 미국은 주 최대 도시) */
  lon: number;
}

// 대표 경도 = 도청 소재지
export const KR_REGIONS: Region[] = [
  { id: "seoul", ko: "서울", native: "서울", lon: 126.98, tz: "Asia/Seoul" },
  { id: "busan", ko: "부산", native: "부산", lon: 129.08, tz: "Asia/Seoul" },
  { id: "daegu", ko: "대구", native: "대구", lon: 128.6, tz: "Asia/Seoul" },
  { id: "incheon", ko: "인천", native: "인천", lon: 126.71, tz: "Asia/Seoul" },
  { id: "gwangju", ko: "광주", native: "광주", lon: 126.85, tz: "Asia/Seoul" },
  { id: "daejeon", ko: "대전", native: "대전", lon: 127.38, tz: "Asia/Seoul" },
  { id: "ulsan", ko: "울산", native: "울산", lon: 129.31, tz: "Asia/Seoul" },
  { id: "sejong", ko: "세종", native: "세종", lon: 127.29, tz: "Asia/Seoul" },
  { id: "gyeonggi", ko: "경기", native: "경기", lon: 127.03, tz: "Asia/Seoul" },
  { id: "gangwon", ko: "강원", native: "강원", lon: 127.73, tz: "Asia/Seoul" },
  { id: "chungbuk", ko: "충북", native: "충북", lon: 127.49, tz: "Asia/Seoul" },
  { id: "chungnam", ko: "충남", native: "충남", lon: 126.66, tz: "Asia/Seoul" },
  { id: "jeonbuk", ko: "전북", native: "전북", lon: 127.11, tz: "Asia/Seoul" },
  { id: "jeonnam", ko: "전남", native: "전남", lon: 126.46, tz: "Asia/Seoul" },
  { id: "gyeongbuk", ko: "경북", native: "경북", lon: 128.73, tz: "Asia/Seoul" },
  { id: "gyeongnam", ko: "경남", native: "경남", lon: 128.68, tz: "Asia/Seoul" },
  { id: "jeju", ko: "제주", native: "제주", lon: 126.53, tz: "Asia/Seoul" },
];

// 대표 경도 = 県庁所在地
export const JP_REGIONS: Region[] = [
  { id: "hokkaido", ko: "홋카이도", native: "北海道", lon: 141.35, tz: "Asia/Tokyo" },
  { id: "aomori", ko: "아오모리", native: "青森県", lon: 140.74, tz: "Asia/Tokyo" },
  { id: "iwate", ko: "이와테", native: "岩手県", lon: 141.15, tz: "Asia/Tokyo" },
  { id: "miyagi", ko: "미야기", native: "宮城県", lon: 140.87, tz: "Asia/Tokyo" },
  { id: "akita", ko: "아키타", native: "秋田県", lon: 140.1, tz: "Asia/Tokyo" },
  { id: "yamagata", ko: "야마가타", native: "山形県", lon: 140.36, tz: "Asia/Tokyo" },
  { id: "fukushima", ko: "후쿠시마", native: "福島県", lon: 140.47, tz: "Asia/Tokyo" },
  { id: "ibaraki", ko: "이바라키", native: "茨城県", lon: 140.45, tz: "Asia/Tokyo" },
  { id: "tochigi", ko: "도치기", native: "栃木県", lon: 139.88, tz: "Asia/Tokyo" },
  { id: "gunma", ko: "군마", native: "群馬県", lon: 139.06, tz: "Asia/Tokyo" },
  { id: "saitama", ko: "사이타마", native: "埼玉県", lon: 139.65, tz: "Asia/Tokyo" },
  { id: "chiba", ko: "지바", native: "千葉県", lon: 140.12, tz: "Asia/Tokyo" },
  { id: "tokyo", ko: "도쿄", native: "東京都", lon: 139.69, tz: "Asia/Tokyo" },
  { id: "kanagawa", ko: "가나가와", native: "神奈川県", lon: 139.64, tz: "Asia/Tokyo" },
  { id: "niigata", ko: "니가타", native: "新潟県", lon: 139.02, tz: "Asia/Tokyo" },
  { id: "toyama", ko: "도야마", native: "富山県", lon: 137.21, tz: "Asia/Tokyo" },
  { id: "ishikawa", ko: "이시카와", native: "石川県", lon: 136.63, tz: "Asia/Tokyo" },
  { id: "fukui", ko: "후쿠이", native: "福井県", lon: 136.22, tz: "Asia/Tokyo" },
  { id: "yamanashi", ko: "야마나시", native: "山梨県", lon: 138.57, tz: "Asia/Tokyo" },
  { id: "nagano", ko: "나가노", native: "長野県", lon: 138.18, tz: "Asia/Tokyo" },
  { id: "gifu", ko: "기후", native: "岐阜県", lon: 136.72, tz: "Asia/Tokyo" },
  { id: "shizuoka", ko: "시즈오카", native: "静岡県", lon: 138.38, tz: "Asia/Tokyo" },
  { id: "aichi", ko: "아이치", native: "愛知県", lon: 136.91, tz: "Asia/Tokyo" },
  { id: "mie", ko: "미에", native: "三重県", lon: 136.51, tz: "Asia/Tokyo" },
  { id: "shiga", ko: "시가", native: "滋賀県", lon: 135.87, tz: "Asia/Tokyo" },
  { id: "kyoto", ko: "교토", native: "京都府", lon: 135.76, tz: "Asia/Tokyo" },
  { id: "osaka", ko: "오사카", native: "大阪府", lon: 135.52, tz: "Asia/Tokyo" },
  { id: "hyogo", ko: "효고", native: "兵庫県", lon: 135.18, tz: "Asia/Tokyo" },
  { id: "nara", ko: "나라", native: "奈良県", lon: 135.83, tz: "Asia/Tokyo" },
  { id: "wakayama", ko: "와카야마", native: "和歌山県", lon: 135.17, tz: "Asia/Tokyo" },
  { id: "tottori", ko: "돗토리", native: "鳥取県", lon: 134.24, tz: "Asia/Tokyo" },
  { id: "shimane", ko: "시마네", native: "島根県", lon: 133.05, tz: "Asia/Tokyo" },
  { id: "okayama", ko: "오카야마", native: "岡山県", lon: 133.93, tz: "Asia/Tokyo" },
  { id: "hiroshima", ko: "히로시마", native: "広島県", lon: 132.46, tz: "Asia/Tokyo" },
  { id: "yamaguchi", ko: "야마구치", native: "山口県", lon: 131.47, tz: "Asia/Tokyo" },
  { id: "tokushima", ko: "도쿠시마", native: "徳島県", lon: 134.56, tz: "Asia/Tokyo" },
  { id: "kagawa", ko: "가가와", native: "香川県", lon: 134.04, tz: "Asia/Tokyo" },
  { id: "ehime", ko: "에히메", native: "愛媛県", lon: 132.77, tz: "Asia/Tokyo" },
  { id: "kochi", ko: "고치", native: "高知県", lon: 133.53, tz: "Asia/Tokyo" },
  { id: "fukuoka", ko: "후쿠오카", native: "福岡県", lon: 130.42, tz: "Asia/Tokyo" },
  { id: "saga", ko: "사가", native: "佐賀県", lon: 130.3, tz: "Asia/Tokyo" },
  { id: "nagasaki", ko: "나가사키", native: "長崎県", lon: 129.87, tz: "Asia/Tokyo" },
  { id: "kumamoto", ko: "구마모토", native: "熊本県", lon: 130.74, tz: "Asia/Tokyo" },
  { id: "oita", ko: "오이타", native: "大分県", lon: 131.61, tz: "Asia/Tokyo" },
  { id: "miyazaki", ko: "미야자키", native: "宮崎県", lon: 131.42, tz: "Asia/Tokyo" },
  { id: "kagoshima", ko: "가고시마", native: "鹿児島県", lon: 130.56, tz: "Asia/Tokyo" },
  { id: "okinawa", ko: "오키나와", native: "沖縄県", lon: 127.68, tz: "Asia/Tokyo" },
];

// 대표 경도 = 주 최대 도시 (뉴욕주는 뉴욕시, 일리노이는 시카고). 두 타임존에 걸친 주는 그 도시의 것.
export const US_REGIONS: Region[] = [
  { id: "al", ko: "앨라배마", native: "Alabama", lon: -86.8, tz: "America/Chicago" },
  { id: "ak", ko: "알래스카", native: "Alaska", lon: -149.9, tz: "America/Anchorage" },
  { id: "az", ko: "애리조나", native: "Arizona", lon: -112.07, tz: "America/Phoenix" },
  { id: "ar", ko: "아칸소", native: "Arkansas", lon: -92.29, tz: "America/Chicago" },
  { id: "ca", ko: "캘리포니아", native: "California", lon: -118.24, tz: "America/Los_Angeles" },
  { id: "co", ko: "콜로라도", native: "Colorado", lon: -104.99, tz: "America/Denver" },
  { id: "ct", ko: "코네티컷", native: "Connecticut", lon: -73.19, tz: "America/New_York" },
  { id: "de", ko: "델라웨어", native: "Delaware", lon: -75.55, tz: "America/New_York" },
  { id: "dc", ko: "워싱턴 D.C.", native: "Washington, D.C.", lon: -77.04, tz: "America/New_York" },
  { id: "fl", ko: "플로리다", native: "Florida", lon: -81.66, tz: "America/New_York" },
  { id: "ga", ko: "조지아", native: "Georgia", lon: -84.39, tz: "America/New_York" },
  { id: "hi", ko: "하와이", native: "Hawaii", lon: -157.86, tz: "Pacific/Honolulu" },
  { id: "id", ko: "아이다호", native: "Idaho", lon: -116.2, tz: "America/Boise" },
  { id: "il", ko: "일리노이", native: "Illinois", lon: -87.63, tz: "America/Chicago" },
  { id: "in", ko: "인디애나", native: "Indiana", lon: -86.16, tz: "America/Indiana/Indianapolis" },
  { id: "ia", ko: "아이오와", native: "Iowa", lon: -93.62, tz: "America/Chicago" },
  { id: "ks", ko: "캔자스", native: "Kansas", lon: -97.34, tz: "America/Chicago" },
  { id: "ky", ko: "켄터키", native: "Kentucky", lon: -85.76, tz: "America/Kentucky/Louisville" },
  { id: "la", ko: "루이지애나", native: "Louisiana", lon: -90.07, tz: "America/Chicago" },
  { id: "me", ko: "메인", native: "Maine", lon: -70.26, tz: "America/New_York" },
  { id: "md", ko: "메릴랜드", native: "Maryland", lon: -76.61, tz: "America/New_York" },
  { id: "ma", ko: "매사추세츠", native: "Massachusetts", lon: -71.06, tz: "America/New_York" },
  { id: "mi", ko: "미시간", native: "Michigan", lon: -83.05, tz: "America/Detroit" },
  { id: "mn", ko: "미네소타", native: "Minnesota", lon: -93.27, tz: "America/Chicago" },
  { id: "ms", ko: "미시시피", native: "Mississippi", lon: -90.18, tz: "America/Chicago" },
  { id: "mo", ko: "미주리", native: "Missouri", lon: -94.58, tz: "America/Chicago" },
  { id: "mt", ko: "몬태나", native: "Montana", lon: -108.5, tz: "America/Denver" },
  { id: "ne", ko: "네브래스카", native: "Nebraska", lon: -95.93, tz: "America/Chicago" },
  { id: "nv", ko: "네바다", native: "Nevada", lon: -115.14, tz: "America/Los_Angeles" },
  { id: "nh", ko: "뉴햄프셔", native: "New Hampshire", lon: -71.46, tz: "America/New_York" },
  { id: "nj", ko: "뉴저지", native: "New Jersey", lon: -74.17, tz: "America/New_York" },
  { id: "nm", ko: "뉴멕시코", native: "New Mexico", lon: -106.65, tz: "America/Denver" },
  { id: "ny", ko: "뉴욕", native: "New York", lon: -74.01, tz: "America/New_York" },
  { id: "nc", ko: "노스캐롤라이나", native: "North Carolina", lon: -80.84, tz: "America/New_York" },
  { id: "nd", ko: "노스다코타", native: "North Dakota", lon: -96.79, tz: "America/Chicago" },
  { id: "oh", ko: "오하이오", native: "Ohio", lon: -82.99, tz: "America/New_York" },
  { id: "ok", ko: "오클라호마", native: "Oklahoma", lon: -97.52, tz: "America/Chicago" },
  { id: "or", ko: "오리건", native: "Oregon", lon: -122.68, tz: "America/Los_Angeles" },
  { id: "pa", ko: "펜실베이니아", native: "Pennsylvania", lon: -75.17, tz: "America/New_York" },
  { id: "ri", ko: "로드아일랜드", native: "Rhode Island", lon: -71.41, tz: "America/New_York" },
  { id: "sc", ko: "사우스캐롤라이나", native: "South Carolina", lon: -79.93, tz: "America/New_York" },
  { id: "sd", ko: "사우스다코타", native: "South Dakota", lon: -96.73, tz: "America/Chicago" },
  { id: "tn", ko: "테네시", native: "Tennessee", lon: -86.78, tz: "America/Chicago" },
  { id: "tx", ko: "텍사스", native: "Texas", lon: -95.37, tz: "America/Chicago" },
  { id: "ut", ko: "유타", native: "Utah", lon: -111.89, tz: "America/Denver" },
  { id: "vt", ko: "버몬트", native: "Vermont", lon: -73.21, tz: "America/New_York" },
  { id: "va", ko: "버지니아", native: "Virginia", lon: -75.98, tz: "America/New_York" },
  { id: "wa", ko: "워싱턴", native: "Washington", lon: -122.33, tz: "America/Los_Angeles" },
  { id: "wv", ko: "웨스트버지니아", native: "West Virginia", lon: -81.63, tz: "America/New_York" },
  { id: "wi", ko: "위스콘신", native: "Wisconsin", lon: -87.91, tz: "America/Chicago" },
  { id: "wy", ko: "와이오밍", native: "Wyoming", lon: -104.82, tz: "America/Denver" },
];

// 대표 경도 = 성도. 본토는 한 타임존(Asia/Shanghai)이지만 경도가 87~126도라 보정 폭이 크다.
// 대만은 넣지 않는다 — 번체(zh-TW) 를 열 때 TW 국가로 따로 붙인다. 그때까지 "그 외" 의 Asia/Taipei.
export const CN_REGIONS: Region[] = [
  { id: "beijing", ko: "베이징", native: "北京", lon: 116.41, tz: "Asia/Shanghai" },
  { id: "tianjin", ko: "톈진", native: "天津", lon: 117.2, tz: "Asia/Shanghai" },
  { id: "shanghai", ko: "상하이", native: "上海", lon: 121.47, tz: "Asia/Shanghai" },
  { id: "chongqing", ko: "충칭", native: "重庆", lon: 106.55, tz: "Asia/Shanghai" },
  { id: "hebei", ko: "허베이", native: "河北", lon: 114.51, tz: "Asia/Shanghai" },
  { id: "shanxi", ko: "산시(山西)", native: "山西", lon: 112.55, tz: "Asia/Shanghai" },
  { id: "liaoning", ko: "랴오닝", native: "辽宁", lon: 123.43, tz: "Asia/Shanghai" },
  { id: "jilin", ko: "지린", native: "吉林", lon: 125.32, tz: "Asia/Shanghai" },
  { id: "heilongjiang", ko: "헤이룽장", native: "黑龙江", lon: 126.53, tz: "Asia/Shanghai" },
  { id: "jiangsu", ko: "장쑤", native: "江苏", lon: 118.8, tz: "Asia/Shanghai" },
  { id: "zhejiang", ko: "저장", native: "浙江", lon: 120.15, tz: "Asia/Shanghai" },
  { id: "anhui", ko: "안후이", native: "安徽", lon: 117.23, tz: "Asia/Shanghai" },
  { id: "fujian", ko: "푸젠", native: "福建", lon: 119.3, tz: "Asia/Shanghai" },
  { id: "jiangxi", ko: "장시", native: "江西", lon: 115.86, tz: "Asia/Shanghai" },
  { id: "shandong", ko: "산둥", native: "山东", lon: 117.0, tz: "Asia/Shanghai" },
  { id: "henan", ko: "허난", native: "河南", lon: 113.63, tz: "Asia/Shanghai" },
  { id: "hubei", ko: "후베이", native: "湖北", lon: 114.31, tz: "Asia/Shanghai" },
  { id: "hunan", ko: "후난", native: "湖南", lon: 112.94, tz: "Asia/Shanghai" },
  { id: "guangdong", ko: "광둥", native: "广东", lon: 113.26, tz: "Asia/Shanghai" },
  { id: "hainan", ko: "하이난", native: "海南", lon: 110.33, tz: "Asia/Shanghai" },
  { id: "sichuan", ko: "쓰촨", native: "四川", lon: 104.07, tz: "Asia/Shanghai" },
  { id: "guizhou", ko: "구이저우", native: "贵州", lon: 106.63, tz: "Asia/Shanghai" },
  { id: "yunnan", ko: "윈난", native: "云南", lon: 102.83, tz: "Asia/Shanghai" },
  { id: "shaanxi", ko: "산시(陕西)", native: "陕西", lon: 108.94, tz: "Asia/Shanghai" },
  { id: "gansu", ko: "간쑤", native: "甘肃", lon: 103.83, tz: "Asia/Shanghai" },
  { id: "qinghai", ko: "칭하이", native: "青海", lon: 101.78, tz: "Asia/Shanghai" },
  { id: "neimenggu", ko: "네이멍구", native: "内蒙古", lon: 111.75, tz: "Asia/Shanghai" },
  { id: "guangxi", ko: "광시", native: "广西", lon: 108.37, tz: "Asia/Shanghai" },
  { id: "xizang", ko: "시짱(티베트)", native: "西藏", lon: 91.11, tz: "Asia/Shanghai" },
  { id: "ningxia", ko: "닝샤", native: "宁夏", lon: 106.23, tz: "Asia/Shanghai" },
  { id: "xinjiang", ko: "신장", native: "新疆", lon: 87.62, tz: "Asia/Shanghai" },
  { id: "hongkong", ko: "홍콩", native: "香港", lon: 114.17, tz: "Asia/Hong_Kong" },
  { id: "macau", ko: "마카오", native: "澳门", lon: 113.54, tz: "Asia/Macau" },
];

/** "잘 모르겠어요" 가 떨어지는 국가 대표 지역 */
export const DEFAULT_REGION_ID: Record<RegionCountry, string> = {
  KR: "seoul",
  JP: "tokyo",
  US: "ny",
  CN: "beijing",
};

const REGIONS: Record<RegionCountry, Region[]> = {
  KR: KR_REGIONS,
  JP: JP_REGIONS,
  US: US_REGIONS,
  CN: CN_REGIONS,
};

export function getRegions(country: RegionCountry): Region[] {
  return REGIONS[country];
}

export function findRegion(country: RegionCountry, id: string): Region | undefined {
  return getRegions(country).find((r) => r.id === id);
}

/** 화면 라벨. ko 는 한국어, 나머지 언어는 현지 표기 — P3 가 언어별 사전을 붙이기 전까지. */
export function regionLabel(r: Region, locale: Locale): string {
  return locale === "ko" ? r.ko : r.native;
}

/**
 * 퍼널·궁합 폼·API 본문이 나르는 출생지. 지역 목록이 있는 나라는 지역을, 그 밖의 나라는
 * 국가 코드(ISO alpha-2)와 그 나라의 타임존을 든다. 구분은 `"regionId" in bp`.
 * 타임존·경도로 풀어 저장하는 쪽은 resolveBirthPlace 를 거친다.
 */
export type BirthPlaceInput =
  | { country: RegionCountry; regionId: string }
  | { country: string; timeZone: string };

/**
 * 출생지 → 엔진이 쓰는 타임존·경도. 타임존 모양은 경도가 없어 보정을 하지 않는다(longitude null).
 * 없는 지역이면 null — 호출자가 거부하거나(입력 검증) 옛 행으로 다룬다(toProfileRow).
 */
export function resolveBirthPlace(
  bp: BirthPlaceInput,
): { timeZone: string; longitude: number | null } | null {
  if (!("regionId" in bp)) {
    // 브라우저가 서버보다 새 tz 를 알 수 있다 — 런타임이 모르는 존은 나라 대표 타임존으로 접는다.
    const timeZone = resolveTimeZone(bp.country, bp.timeZone);
    return timeZone ? { timeZone, longitude: null } : null;
  }
  const r = findRegion(bp.country, bp.regionId);
  return r ? { timeZone: r.tz, longitude: r.lon } : null;
}
