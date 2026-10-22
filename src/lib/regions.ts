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
  /** 네 언어 화면 라벨. 현지 언어 칸이 현지 표기다 (JP 의 ja 는 都道府県, CN 의 zh 는 간체). */
  label: Record<Locale, string>;
  /** IANA 타임존 */
  tz: string;
  /** 대표 경도 (도청·현청·성도 소재지, 미국은 주 최대 도시) */
  lon: number;
}

// 대표 경도 = 도청 소재지
export const KR_REGIONS: Region[] = [
  { id: "seoul", label: { ko: "서울", ja: "ソウル", en: "Seoul", zh: "首尔" }, lon: 126.98, tz: "Asia/Seoul" },
  { id: "busan", label: { ko: "부산", ja: "釜山", en: "Busan", zh: "釜山" }, lon: 129.08, tz: "Asia/Seoul" },
  { id: "daegu", label: { ko: "대구", ja: "大邱", en: "Daegu", zh: "大邱" }, lon: 128.6, tz: "Asia/Seoul" },
  { id: "incheon", label: { ko: "인천", ja: "仁川", en: "Incheon", zh: "仁川" }, lon: 126.71, tz: "Asia/Seoul" },
  { id: "gwangju", label: { ko: "광주", ja: "光州", en: "Gwangju", zh: "光州" }, lon: 126.85, tz: "Asia/Seoul" },
  { id: "daejeon", label: { ko: "대전", ja: "大田", en: "Daejeon", zh: "大田" }, lon: 127.38, tz: "Asia/Seoul" },
  { id: "ulsan", label: { ko: "울산", ja: "蔚山", en: "Ulsan", zh: "蔚山" }, lon: 129.31, tz: "Asia/Seoul" },
  { id: "sejong", label: { ko: "세종", ja: "世宗", en: "Sejong", zh: "世宗" }, lon: 127.29, tz: "Asia/Seoul" },
  { id: "gyeonggi", label: { ko: "경기", ja: "京畿", en: "Gyeonggi", zh: "京畿" }, lon: 127.03, tz: "Asia/Seoul" },
  { id: "gangwon", label: { ko: "강원", ja: "江原", en: "Gangwon", zh: "江原" }, lon: 127.73, tz: "Asia/Seoul" },
  { id: "chungbuk", label: { ko: "충북", ja: "忠北", en: "Chungbuk", zh: "忠北" }, lon: 127.49, tz: "Asia/Seoul" },
  { id: "chungnam", label: { ko: "충남", ja: "忠南", en: "Chungnam", zh: "忠南" }, lon: 126.66, tz: "Asia/Seoul" },
  { id: "jeonbuk", label: { ko: "전북", ja: "全北", en: "Jeonbuk", zh: "全北" }, lon: 127.11, tz: "Asia/Seoul" },
  { id: "jeonnam", label: { ko: "전남", ja: "全南", en: "Jeonnam", zh: "全南" }, lon: 126.46, tz: "Asia/Seoul" },
  { id: "gyeongbuk", label: { ko: "경북", ja: "慶北", en: "Gyeongbuk", zh: "庆北" }, lon: 128.73, tz: "Asia/Seoul" },
  { id: "gyeongnam", label: { ko: "경남", ja: "慶南", en: "Gyeongnam", zh: "庆南" }, lon: 128.68, tz: "Asia/Seoul" },
  { id: "jeju", label: { ko: "제주", ja: "済州", en: "Jeju", zh: "济州" }, lon: 126.53, tz: "Asia/Seoul" },
];

// 대표 경도 = 県庁所在地
export const JP_REGIONS: Region[] = [
  { id: "hokkaido", label: { ko: "홋카이도", ja: "北海道", en: "Hokkaido", zh: "北海道" }, lon: 141.35, tz: "Asia/Tokyo" },
  { id: "aomori", label: { ko: "아오모리", ja: "青森県", en: "Aomori", zh: "青森县" }, lon: 140.74, tz: "Asia/Tokyo" },
  { id: "iwate", label: { ko: "이와테", ja: "岩手県", en: "Iwate", zh: "岩手县" }, lon: 141.15, tz: "Asia/Tokyo" },
  { id: "miyagi", label: { ko: "미야기", ja: "宮城県", en: "Miyagi", zh: "宫城县" }, lon: 140.87, tz: "Asia/Tokyo" },
  { id: "akita", label: { ko: "아키타", ja: "秋田県", en: "Akita", zh: "秋田县" }, lon: 140.1, tz: "Asia/Tokyo" },
  { id: "yamagata", label: { ko: "야마가타", ja: "山形県", en: "Yamagata", zh: "山形县" }, lon: 140.36, tz: "Asia/Tokyo" },
  { id: "fukushima", label: { ko: "후쿠시마", ja: "福島県", en: "Fukushima", zh: "福岛县" }, lon: 140.47, tz: "Asia/Tokyo" },
  { id: "ibaraki", label: { ko: "이바라키", ja: "茨城県", en: "Ibaraki", zh: "茨城县" }, lon: 140.45, tz: "Asia/Tokyo" },
  { id: "tochigi", label: { ko: "도치기", ja: "栃木県", en: "Tochigi", zh: "栃木县" }, lon: 139.88, tz: "Asia/Tokyo" },
  { id: "gunma", label: { ko: "군마", ja: "群馬県", en: "Gunma", zh: "群马县" }, lon: 139.06, tz: "Asia/Tokyo" },
  { id: "saitama", label: { ko: "사이타마", ja: "埼玉県", en: "Saitama", zh: "埼玉县" }, lon: 139.65, tz: "Asia/Tokyo" },
  { id: "chiba", label: { ko: "지바", ja: "千葉県", en: "Chiba", zh: "千叶县" }, lon: 140.12, tz: "Asia/Tokyo" },
  { id: "tokyo", label: { ko: "도쿄", ja: "東京都", en: "Tokyo", zh: "东京都" }, lon: 139.69, tz: "Asia/Tokyo" },
  { id: "kanagawa", label: { ko: "가나가와", ja: "神奈川県", en: "Kanagawa", zh: "神奈川县" }, lon: 139.64, tz: "Asia/Tokyo" },
  { id: "niigata", label: { ko: "니가타", ja: "新潟県", en: "Niigata", zh: "新潟县" }, lon: 139.02, tz: "Asia/Tokyo" },
  { id: "toyama", label: { ko: "도야마", ja: "富山県", en: "Toyama", zh: "富山县" }, lon: 137.21, tz: "Asia/Tokyo" },
  { id: "ishikawa", label: { ko: "이시카와", ja: "石川県", en: "Ishikawa", zh: "石川县" }, lon: 136.63, tz: "Asia/Tokyo" },
  { id: "fukui", label: { ko: "후쿠이", ja: "福井県", en: "Fukui", zh: "福井县" }, lon: 136.22, tz: "Asia/Tokyo" },
  { id: "yamanashi", label: { ko: "야마나시", ja: "山梨県", en: "Yamanashi", zh: "山梨县" }, lon: 138.57, tz: "Asia/Tokyo" },
  { id: "nagano", label: { ko: "나가노", ja: "長野県", en: "Nagano", zh: "长野县" }, lon: 138.18, tz: "Asia/Tokyo" },
  { id: "gifu", label: { ko: "기후", ja: "岐阜県", en: "Gifu", zh: "岐阜县" }, lon: 136.72, tz: "Asia/Tokyo" },
  { id: "shizuoka", label: { ko: "시즈오카", ja: "静岡県", en: "Shizuoka", zh: "静冈县" }, lon: 138.38, tz: "Asia/Tokyo" },
  { id: "aichi", label: { ko: "아이치", ja: "愛知県", en: "Aichi", zh: "爱知县" }, lon: 136.91, tz: "Asia/Tokyo" },
  { id: "mie", label: { ko: "미에", ja: "三重県", en: "Mie", zh: "三重县" }, lon: 136.51, tz: "Asia/Tokyo" },
  { id: "shiga", label: { ko: "시가", ja: "滋賀県", en: "Shiga", zh: "滋贺县" }, lon: 135.87, tz: "Asia/Tokyo" },
  { id: "kyoto", label: { ko: "교토", ja: "京都府", en: "Kyoto", zh: "京都府" }, lon: 135.76, tz: "Asia/Tokyo" },
  { id: "osaka", label: { ko: "오사카", ja: "大阪府", en: "Osaka", zh: "大阪府" }, lon: 135.52, tz: "Asia/Tokyo" },
  { id: "hyogo", label: { ko: "효고", ja: "兵庫県", en: "Hyogo", zh: "兵库县" }, lon: 135.18, tz: "Asia/Tokyo" },
  { id: "nara", label: { ko: "나라", ja: "奈良県", en: "Nara", zh: "奈良县" }, lon: 135.83, tz: "Asia/Tokyo" },
  { id: "wakayama", label: { ko: "와카야마", ja: "和歌山県", en: "Wakayama", zh: "和歌山县" }, lon: 135.17, tz: "Asia/Tokyo" },
  { id: "tottori", label: { ko: "돗토리", ja: "鳥取県", en: "Tottori", zh: "鸟取县" }, lon: 134.24, tz: "Asia/Tokyo" },
  { id: "shimane", label: { ko: "시마네", ja: "島根県", en: "Shimane", zh: "岛根县" }, lon: 133.05, tz: "Asia/Tokyo" },
  { id: "okayama", label: { ko: "오카야마", ja: "岡山県", en: "Okayama", zh: "冈山县" }, lon: 133.93, tz: "Asia/Tokyo" },
  { id: "hiroshima", label: { ko: "히로시마", ja: "広島県", en: "Hiroshima", zh: "广岛县" }, lon: 132.46, tz: "Asia/Tokyo" },
  { id: "yamaguchi", label: { ko: "야마구치", ja: "山口県", en: "Yamaguchi", zh: "山口县" }, lon: 131.47, tz: "Asia/Tokyo" },
  { id: "tokushima", label: { ko: "도쿠시마", ja: "徳島県", en: "Tokushima", zh: "德岛县" }, lon: 134.56, tz: "Asia/Tokyo" },
  { id: "kagawa", label: { ko: "가가와", ja: "香川県", en: "Kagawa", zh: "香川县" }, lon: 134.04, tz: "Asia/Tokyo" },
  { id: "ehime", label: { ko: "에히메", ja: "愛媛県", en: "Ehime", zh: "爱媛县" }, lon: 132.77, tz: "Asia/Tokyo" },
  { id: "kochi", label: { ko: "고치", ja: "高知県", en: "Kochi", zh: "高知县" }, lon: 133.53, tz: "Asia/Tokyo" },
  { id: "fukuoka", label: { ko: "후쿠오카", ja: "福岡県", en: "Fukuoka", zh: "福冈县" }, lon: 130.42, tz: "Asia/Tokyo" },
  { id: "saga", label: { ko: "사가", ja: "佐賀県", en: "Saga", zh: "佐贺县" }, lon: 130.3, tz: "Asia/Tokyo" },
  { id: "nagasaki", label: { ko: "나가사키", ja: "長崎県", en: "Nagasaki", zh: "长崎县" }, lon: 129.87, tz: "Asia/Tokyo" },
  { id: "kumamoto", label: { ko: "구마모토", ja: "熊本県", en: "Kumamoto", zh: "熊本县" }, lon: 130.74, tz: "Asia/Tokyo" },
  { id: "oita", label: { ko: "오이타", ja: "大分県", en: "Oita", zh: "大分县" }, lon: 131.61, tz: "Asia/Tokyo" },
  { id: "miyazaki", label: { ko: "미야자키", ja: "宮崎県", en: "Miyazaki", zh: "宫崎县" }, lon: 131.42, tz: "Asia/Tokyo" },
  { id: "kagoshima", label: { ko: "가고시마", ja: "鹿児島県", en: "Kagoshima", zh: "鹿儿岛县" }, lon: 130.56, tz: "Asia/Tokyo" },
  { id: "okinawa", label: { ko: "오키나와", ja: "沖縄県", en: "Okinawa", zh: "冲绳县" }, lon: 127.68, tz: "Asia/Tokyo" },
];

// 대표 경도 = 주 최대 도시 (뉴욕주는 뉴욕시, 일리노이는 시카고). 두 타임존에 걸친 주는 그 도시의 것.
export const US_REGIONS: Region[] = [
  { id: "al", label: { ko: "앨라배마", ja: "アラバマ", en: "Alabama", zh: "亚拉巴马" }, lon: -86.8, tz: "America/Chicago" },
  { id: "ak", label: { ko: "알래스카", ja: "アラスカ", en: "Alaska", zh: "阿拉斯加" }, lon: -149.9, tz: "America/Anchorage" },
  { id: "az", label: { ko: "애리조나", ja: "アリゾナ", en: "Arizona", zh: "亚利桑那" }, lon: -112.07, tz: "America/Phoenix" },
  { id: "ar", label: { ko: "아칸소", ja: "アーカンソー", en: "Arkansas", zh: "阿肯色" }, lon: -92.29, tz: "America/Chicago" },
  { id: "ca", label: { ko: "캘리포니아", ja: "カリフォルニア", en: "California", zh: "加利福尼亚" }, lon: -118.24, tz: "America/Los_Angeles" },
  { id: "co", label: { ko: "콜로라도", ja: "コロラド", en: "Colorado", zh: "科罗拉多" }, lon: -104.99, tz: "America/Denver" },
  { id: "ct", label: { ko: "코네티컷", ja: "コネチカット", en: "Connecticut", zh: "康涅狄格" }, lon: -73.19, tz: "America/New_York" },
  { id: "de", label: { ko: "델라웨어", ja: "デラウェア", en: "Delaware", zh: "特拉华" }, lon: -75.55, tz: "America/New_York" },
  { id: "dc", label: { ko: "워싱턴 D.C.", ja: "ワシントンD.C.", en: "Washington, D.C.", zh: "华盛顿特区" }, lon: -77.04, tz: "America/New_York" },
  { id: "fl", label: { ko: "플로리다", ja: "フロリダ", en: "Florida", zh: "佛罗里达" }, lon: -81.66, tz: "America/New_York" },
  { id: "ga", label: { ko: "조지아", ja: "ジョージア", en: "Georgia", zh: "佐治亚" }, lon: -84.39, tz: "America/New_York" },
  { id: "hi", label: { ko: "하와이", ja: "ハワイ", en: "Hawaii", zh: "夏威夷" }, lon: -157.86, tz: "Pacific/Honolulu" },
  { id: "id", label: { ko: "아이다호", ja: "アイダホ", en: "Idaho", zh: "爱达荷" }, lon: -116.2, tz: "America/Boise" },
  { id: "il", label: { ko: "일리노이", ja: "イリノイ", en: "Illinois", zh: "伊利诺伊" }, lon: -87.63, tz: "America/Chicago" },
  { id: "in", label: { ko: "인디애나", ja: "インディアナ", en: "Indiana", zh: "印第安纳" }, lon: -86.16, tz: "America/Indiana/Indianapolis" },
  { id: "ia", label: { ko: "아이오와", ja: "アイオワ", en: "Iowa", zh: "艾奥瓦" }, lon: -93.62, tz: "America/Chicago" },
  { id: "ks", label: { ko: "캔자스", ja: "カンザス", en: "Kansas", zh: "堪萨斯" }, lon: -97.34, tz: "America/Chicago" },
  { id: "ky", label: { ko: "켄터키", ja: "ケンタッキー", en: "Kentucky", zh: "肯塔基" }, lon: -85.76, tz: "America/Kentucky/Louisville" },
  { id: "la", label: { ko: "루이지애나", ja: "ルイジアナ", en: "Louisiana", zh: "路易斯安那" }, lon: -90.07, tz: "America/Chicago" },
  { id: "me", label: { ko: "메인", ja: "メイン", en: "Maine", zh: "缅因" }, lon: -70.26, tz: "America/New_York" },
  { id: "md", label: { ko: "메릴랜드", ja: "メリーランド", en: "Maryland", zh: "马里兰" }, lon: -76.61, tz: "America/New_York" },
  { id: "ma", label: { ko: "매사추세츠", ja: "マサチューセッツ", en: "Massachusetts", zh: "马萨诸塞" }, lon: -71.06, tz: "America/New_York" },
  { id: "mi", label: { ko: "미시간", ja: "ミシガン", en: "Michigan", zh: "密歇根" }, lon: -83.05, tz: "America/Detroit" },
  { id: "mn", label: { ko: "미네소타", ja: "ミネソタ", en: "Minnesota", zh: "明尼苏达" }, lon: -93.27, tz: "America/Chicago" },
  { id: "ms", label: { ko: "미시시피", ja: "ミシシッピ", en: "Mississippi", zh: "密西西比" }, lon: -90.18, tz: "America/Chicago" },
  { id: "mo", label: { ko: "미주리", ja: "ミズーリ", en: "Missouri", zh: "密苏里" }, lon: -94.58, tz: "America/Chicago" },
  { id: "mt", label: { ko: "몬태나", ja: "モンタナ", en: "Montana", zh: "蒙大拿" }, lon: -108.5, tz: "America/Denver" },
  { id: "ne", label: { ko: "네브래스카", ja: "ネブラスカ", en: "Nebraska", zh: "内布拉斯加" }, lon: -95.93, tz: "America/Chicago" },
  { id: "nv", label: { ko: "네바다", ja: "ネバダ", en: "Nevada", zh: "内华达" }, lon: -115.14, tz: "America/Los_Angeles" },
  { id: "nh", label: { ko: "뉴햄프셔", ja: "ニューハンプシャー", en: "New Hampshire", zh: "新罕布什尔" }, lon: -71.46, tz: "America/New_York" },
  { id: "nj", label: { ko: "뉴저지", ja: "ニュージャージー", en: "New Jersey", zh: "新泽西" }, lon: -74.17, tz: "America/New_York" },
  { id: "nm", label: { ko: "뉴멕시코", ja: "ニューメキシコ", en: "New Mexico", zh: "新墨西哥" }, lon: -106.65, tz: "America/Denver" },
  { id: "ny", label: { ko: "뉴욕", ja: "ニューヨーク", en: "New York", zh: "纽约" }, lon: -74.01, tz: "America/New_York" },
  { id: "nc", label: { ko: "노스캐롤라이나", ja: "ノースカロライナ", en: "North Carolina", zh: "北卡罗来纳" }, lon: -80.84, tz: "America/New_York" },
  { id: "nd", label: { ko: "노스다코타", ja: "ノースダコタ", en: "North Dakota", zh: "北达科他" }, lon: -96.79, tz: "America/Chicago" },
  { id: "oh", label: { ko: "오하이오", ja: "オハイオ", en: "Ohio", zh: "俄亥俄" }, lon: -82.99, tz: "America/New_York" },
  { id: "ok", label: { ko: "오클라호마", ja: "オクラホマ", en: "Oklahoma", zh: "俄克拉荷马" }, lon: -97.52, tz: "America/Chicago" },
  { id: "or", label: { ko: "오리건", ja: "オレゴン", en: "Oregon", zh: "俄勒冈" }, lon: -122.68, tz: "America/Los_Angeles" },
  { id: "pa", label: { ko: "펜실베이니아", ja: "ペンシルベニア", en: "Pennsylvania", zh: "宾夕法尼亚" }, lon: -75.17, tz: "America/New_York" },
  { id: "ri", label: { ko: "로드아일랜드", ja: "ロードアイランド", en: "Rhode Island", zh: "罗得岛" }, lon: -71.41, tz: "America/New_York" },
  { id: "sc", label: { ko: "사우스캐롤라이나", ja: "サウスカロライナ", en: "South Carolina", zh: "南卡罗来纳" }, lon: -79.93, tz: "America/New_York" },
  { id: "sd", label: { ko: "사우스다코타", ja: "サウスダコタ", en: "South Dakota", zh: "南达科他" }, lon: -96.73, tz: "America/Chicago" },
  { id: "tn", label: { ko: "테네시", ja: "テネシー", en: "Tennessee", zh: "田纳西" }, lon: -86.78, tz: "America/Chicago" },
  { id: "tx", label: { ko: "텍사스", ja: "テキサス", en: "Texas", zh: "得克萨斯" }, lon: -95.37, tz: "America/Chicago" },
  { id: "ut", label: { ko: "유타", ja: "ユタ", en: "Utah", zh: "犹他" }, lon: -111.89, tz: "America/Denver" },
  { id: "vt", label: { ko: "버몬트", ja: "バーモント", en: "Vermont", zh: "佛蒙特" }, lon: -73.21, tz: "America/New_York" },
  { id: "va", label: { ko: "버지니아", ja: "バージニア", en: "Virginia", zh: "弗吉尼亚" }, lon: -75.98, tz: "America/New_York" },
  { id: "wa", label: { ko: "워싱턴", ja: "ワシントン", en: "Washington", zh: "华盛顿" }, lon: -122.33, tz: "America/Los_Angeles" },
  { id: "wv", label: { ko: "웨스트버지니아", ja: "ウェストバージニア", en: "West Virginia", zh: "西弗吉尼亚" }, lon: -81.63, tz: "America/New_York" },
  { id: "wi", label: { ko: "위스콘신", ja: "ウィスコンシン", en: "Wisconsin", zh: "威斯康星" }, lon: -87.91, tz: "America/Chicago" },
  { id: "wy", label: { ko: "와이오밍", ja: "ワイオミング", en: "Wyoming", zh: "怀俄明" }, lon: -104.82, tz: "America/Denver" },
];

// 대표 경도 = 성도. 본토는 한 타임존(Asia/Shanghai)이지만 경도가 87~126도라 보정 폭이 크다.
// 대만은 넣지 않는다 — 번체(zh-TW) 를 열 때 TW 국가로 따로 붙인다. 그때까지 "그 외" 의 Asia/Taipei.
export const CN_REGIONS: Region[] = [
  { id: "beijing", label: { ko: "베이징", ja: "北京", en: "Beijing", zh: "北京" }, lon: 116.41, tz: "Asia/Shanghai" },
  { id: "tianjin", label: { ko: "톈진", ja: "天津", en: "Tianjin", zh: "天津" }, lon: 117.2, tz: "Asia/Shanghai" },
  { id: "shanghai", label: { ko: "상하이", ja: "上海", en: "Shanghai", zh: "上海" }, lon: 121.47, tz: "Asia/Shanghai" },
  { id: "chongqing", label: { ko: "충칭", ja: "重慶", en: "Chongqing", zh: "重庆" }, lon: 106.55, tz: "Asia/Shanghai" },
  { id: "hebei", label: { ko: "허베이", ja: "河北", en: "Hebei", zh: "河北" }, lon: 114.51, tz: "Asia/Shanghai" },
  { id: "shanxi", label: { ko: "산시(山西)", ja: "山西", en: "Shanxi", zh: "山西" }, lon: 112.55, tz: "Asia/Shanghai" },
  { id: "liaoning", label: { ko: "랴오닝", ja: "遼寧", en: "Liaoning", zh: "辽宁" }, lon: 123.43, tz: "Asia/Shanghai" },
  { id: "jilin", label: { ko: "지린", ja: "吉林", en: "Jilin", zh: "吉林" }, lon: 125.32, tz: "Asia/Shanghai" },
  { id: "heilongjiang", label: { ko: "헤이룽장", ja: "黒竜江", en: "Heilongjiang", zh: "黑龙江" }, lon: 126.53, tz: "Asia/Shanghai" },
  { id: "jiangsu", label: { ko: "장쑤", ja: "江蘇", en: "Jiangsu", zh: "江苏" }, lon: 118.8, tz: "Asia/Shanghai" },
  { id: "zhejiang", label: { ko: "저장", ja: "浙江", en: "Zhejiang", zh: "浙江" }, lon: 120.15, tz: "Asia/Shanghai" },
  { id: "anhui", label: { ko: "안후이", ja: "安徽", en: "Anhui", zh: "安徽" }, lon: 117.23, tz: "Asia/Shanghai" },
  { id: "fujian", label: { ko: "푸젠", ja: "福建", en: "Fujian", zh: "福建" }, lon: 119.3, tz: "Asia/Shanghai" },
  { id: "jiangxi", label: { ko: "장시", ja: "江西", en: "Jiangxi", zh: "江西" }, lon: 115.86, tz: "Asia/Shanghai" },
  { id: "shandong", label: { ko: "산둥", ja: "山東", en: "Shandong", zh: "山东" }, lon: 117.0, tz: "Asia/Shanghai" },
  { id: "henan", label: { ko: "허난", ja: "河南", en: "Henan", zh: "河南" }, lon: 113.63, tz: "Asia/Shanghai" },
  { id: "hubei", label: { ko: "후베이", ja: "湖北", en: "Hubei", zh: "湖北" }, lon: 114.31, tz: "Asia/Shanghai" },
  { id: "hunan", label: { ko: "후난", ja: "湖南", en: "Hunan", zh: "湖南" }, lon: 112.94, tz: "Asia/Shanghai" },
  { id: "guangdong", label: { ko: "광둥", ja: "広東", en: "Guangdong", zh: "广东" }, lon: 113.26, tz: "Asia/Shanghai" },
  { id: "hainan", label: { ko: "하이난", ja: "海南", en: "Hainan", zh: "海南" }, lon: 110.33, tz: "Asia/Shanghai" },
  { id: "sichuan", label: { ko: "쓰촨", ja: "四川", en: "Sichuan", zh: "四川" }, lon: 104.07, tz: "Asia/Shanghai" },
  { id: "guizhou", label: { ko: "구이저우", ja: "貴州", en: "Guizhou", zh: "贵州" }, lon: 106.63, tz: "Asia/Shanghai" },
  { id: "yunnan", label: { ko: "윈난", ja: "雲南", en: "Yunnan", zh: "云南" }, lon: 102.83, tz: "Asia/Shanghai" },
  { id: "shaanxi", label: { ko: "산시(陕西)", ja: "陝西", en: "Shaanxi", zh: "陕西" }, lon: 108.94, tz: "Asia/Shanghai" },
  { id: "gansu", label: { ko: "간쑤", ja: "甘粛", en: "Gansu", zh: "甘肃" }, lon: 103.83, tz: "Asia/Shanghai" },
  { id: "qinghai", label: { ko: "칭하이", ja: "青海", en: "Qinghai", zh: "青海" }, lon: 101.78, tz: "Asia/Shanghai" },
  { id: "neimenggu", label: { ko: "네이멍구", ja: "内モンゴル", en: "Inner Mongolia", zh: "内蒙古" }, lon: 111.75, tz: "Asia/Shanghai" },
  { id: "guangxi", label: { ko: "광시", ja: "広西", en: "Guangxi", zh: "广西" }, lon: 108.37, tz: "Asia/Shanghai" },
  { id: "xizang", label: { ko: "시짱(티베트)", ja: "チベット", en: "Tibet", zh: "西藏" }, lon: 91.11, tz: "Asia/Shanghai" },
  { id: "ningxia", label: { ko: "닝샤", ja: "寧夏", en: "Ningxia", zh: "宁夏" }, lon: 106.23, tz: "Asia/Shanghai" },
  { id: "xinjiang", label: { ko: "신장", ja: "新疆", en: "Xinjiang", zh: "新疆" }, lon: 87.62, tz: "Asia/Shanghai" },
  { id: "hongkong", label: { ko: "홍콩", ja: "香港", en: "Hong Kong", zh: "香港" }, lon: 114.17, tz: "Asia/Hong_Kong" },
  { id: "macau", label: { ko: "마카오", ja: "マカオ", en: "Macau", zh: "澳门" }, lon: 113.54, tz: "Asia/Macau" },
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

/** 화면 라벨 — 화면 언어의 이름. */
export function regionLabel(r: Region, locale: Locale): string {
  return r.label[locale];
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
