import { getAllCountries, getCountry } from "countries-and-timezones";
import type { Locale } from "@/i18n/locales";
import { isValidTimeZone } from "@/lib/saju-core/time-zone";

/**
 * 전 세계 국가(ISO 3166-1 alpha-2)와 그 나라의 IANA 타임존.
 *
 * 국가 → 타임존 목록과 영어 이름은 `countries-and-timezones`(IANA zone1970.tab 그대로)에서
 * 읽는다. 손으로 표를 만들지 않는 이유: tz 데이터가 바뀔 때 패키지 갱신으로 따라간다.
 * ko·ja·zh 이름은 우리 표다(세 표는 같은 키 집합 — 테스트가 잠근다). en 은 패키지 영어명.
 *
 * 지역 목록(경도)이 있는 나라는 src/lib/regions.ts 가 따로 가진다. 여기 없는 나라는 타임존만
 * 고르고 경도 보정을 하지 않는다.
 */

/** 패키지의 248개 코드 전부. 테스트가 누락·초과를 잡는다. */
export const COUNTRY_KO: Record<string, string> = {
  AD: "안도라", AE: "아랍에미리트", AF: "아프가니스탄", AG: "앤티가 바부다", AI: "앵귈라",
  AL: "알바니아", AM: "아르메니아", AO: "앙골라", AQ: "남극", AR: "아르헨티나",
  AS: "아메리칸사모아", AT: "오스트리아", AU: "호주", AW: "아루바", AX: "올란드 제도",
  AZ: "아제르바이잔", BA: "보스니아 헤르체고비나", BB: "바베이도스", BD: "방글라데시", BE: "벨기에",
  BF: "부르키나파소", BG: "불가리아", BH: "바레인", BI: "부룬디", BJ: "베냉",
  BL: "생바르텔레미", BM: "버뮤다", BN: "브루나이", BO: "볼리비아", BQ: "카리브 네덜란드",
  BR: "브라질", BS: "바하마", BT: "부탄", BW: "보츠와나", BY: "벨라루스",
  BZ: "벨리즈", CA: "캐나다", CC: "코코스 제도", CD: "콩고민주공화국", CF: "중앙아프리카공화국",
  CG: "콩고공화국", CH: "스위스", CI: "코트디부아르", CK: "쿡 제도", CL: "칠레",
  CM: "카메룬", CN: "중국", CO: "콜롬비아", CR: "코스타리카", CU: "쿠바",
  CV: "카보베르데", CW: "퀴라소", CX: "크리스마스섬", CY: "키프로스", CZ: "체코",
  DE: "독일", DJ: "지부티", DK: "덴마크", DM: "도미니카", DO: "도미니카공화국",
  DZ: "알제리", EC: "에콰도르", EE: "에스토니아", EG: "이집트", EH: "서사하라",
  ER: "에리트레아", ES: "스페인", ET: "에티오피아", FI: "핀란드", FJ: "피지",
  FK: "포클랜드 제도", FM: "미크로네시아", FO: "페로 제도", FR: "프랑스", GA: "가봉",
  GB: "영국", GD: "그레나다", GE: "조지아", GF: "프랑스령 기아나", GG: "건지",
  GH: "가나", GI: "지브롤터", GL: "그린란드", GM: "감비아", GN: "기니",
  GP: "과들루프", GQ: "적도기니", GR: "그리스", GS: "사우스조지아 사우스샌드위치 제도", GT: "과테말라",
  GU: "괌", GW: "기니비사우", GY: "가이아나", HK: "홍콩", HM: "허드 맥도널드 제도",
  HN: "온두라스", HR: "크로아티아", HT: "아이티", HU: "헝가리", ID: "인도네시아",
  IE: "아일랜드", IL: "이스라엘", IM: "맨섬", IN: "인도", IO: "영국령 인도양 지역",
  IQ: "이라크", IR: "이란", IS: "아이슬란드", IT: "이탈리아", JE: "저지",
  JM: "자메이카", JO: "요르단", JP: "일본", KE: "케냐", KG: "키르기스스탄",
  KH: "캄보디아", KI: "키리바시", KM: "코모로", KN: "세인트키츠 네비스", KP: "북한",
  KR: "대한민국", KW: "쿠웨이트", KY: "케이맨 제도", KZ: "카자흐스탄", LA: "라오스",
  LB: "레바논", LC: "세인트루시아", LI: "리히텐슈타인", LK: "스리랑카", LR: "라이베리아",
  LS: "레소토", LT: "리투아니아", LU: "룩셈부르크", LV: "라트비아", LY: "리비아",
  MA: "모로코", MC: "모나코", MD: "몰도바", ME: "몬테네그로", MF: "생마르탱",
  MG: "마다가스카르", MH: "마셜 제도", MK: "북마케도니아", ML: "말리", MM: "미얀마",
  MN: "몽골", MO: "마카오", MP: "북마리아나 제도", MQ: "마르티니크", MR: "모리타니",
  MS: "몬트세랫", MT: "몰타", MU: "모리셔스", MV: "몰디브", MW: "말라위",
  MX: "멕시코", MY: "말레이시아", MZ: "모잠비크", NA: "나미비아", NC: "누벨칼레도니",
  NE: "니제르", NF: "노퍽섬", NG: "나이지리아", NI: "니카라과", NL: "네덜란드",
  NO: "노르웨이", NP: "네팔", NR: "나우루", NU: "니우에", NZ: "뉴질랜드",
  OM: "오만", PA: "파나마", PE: "페루", PF: "프랑스령 폴리네시아", PG: "파푸아뉴기니",
  PH: "필리핀", PK: "파키스탄", PL: "폴란드", PM: "생피에르 미클롱", PN: "핏케언 제도",
  PR: "푸에르토리코", PS: "팔레스타인", PT: "포르투갈", PW: "팔라우", PY: "파라과이",
  QA: "카타르", RE: "레위니옹", RO: "루마니아", RS: "세르비아", RU: "러시아",
  RW: "르완다", SA: "사우디아라비아", SB: "솔로몬 제도", SC: "세이셸", SD: "수단",
  SE: "스웨덴", SG: "싱가포르", SH: "세인트헬레나", SI: "슬로베니아", SJ: "스발바르 얀마옌",
  SK: "슬로바키아", SL: "시에라리온", SM: "산마리노", SN: "세네갈", SO: "소말리아",
  SR: "수리남", SS: "남수단", ST: "상투메 프린시페", SV: "엘살바도르", SX: "신트마르턴",
  SY: "시리아", SZ: "에스와티니", TC: "터크스 케이커스 제도", TD: "차드", TF: "프랑스령 남방 및 남극",
  TG: "토고", TH: "태국", TJ: "타지키스탄", TK: "토켈라우", TL: "동티모르",
  TM: "투르크메니스탄", TN: "튀니지", TO: "통가", TR: "튀르키예", TT: "트리니다드 토바고",
  TV: "투발루", TW: "대만", TZ: "탄자니아", UA: "우크라이나", UG: "우간다",
  UM: "미국령 군소 제도", US: "미국", UY: "우루과이", UZ: "우즈베키스탄", VA: "바티칸",
  VC: "세인트빈센트 그레나딘", VE: "베네수엘라", VG: "영국령 버진아일랜드", VI: "미국령 버진아일랜드", VN: "베트남",
  VU: "바누아투", WF: "왈리스 푸투나", WS: "사모아", YE: "예멘", YT: "마요트",
  ZA: "남아프리카공화국", ZM: "잠비아", ZW: "짐바브웨",
};

/** 일본어 통칭. COUNTRY_KO 와 같은 키·같은 순서. */
export const COUNTRY_JA: Record<string, string> = {
  AD: "アンドラ", AE: "アラブ首長国連邦", AF: "アフガニスタン", AG: "アンティグア・バーブーダ", AI: "アンギラ",
  AL: "アルバニア", AM: "アルメニア", AO: "アンゴラ", AQ: "南極", AR: "アルゼンチン",
  AS: "米領サモア", AT: "オーストリア", AU: "オーストラリア", AW: "アルバ", AX: "オーランド諸島",
  AZ: "アゼルバイジャン", BA: "ボスニア・ヘルツェゴビナ", BB: "バルバドス", BD: "バングラデシュ", BE: "ベルギー",
  BF: "ブルキナファソ", BG: "ブルガリア", BH: "バーレーン", BI: "ブルンジ", BJ: "ベナン",
  BL: "サン・バルテルミー", BM: "バミューダ", BN: "ブルネイ", BO: "ボリビア", BQ: "カリブ・オランダ",
  BR: "ブラジル", BS: "バハマ", BT: "ブータン", BW: "ボツワナ", BY: "ベラルーシ",
  BZ: "ベリーズ", CA: "カナダ", CC: "ココス諸島", CD: "コンゴ民主共和国", CF: "中央アフリカ共和国",
  CG: "コンゴ共和国", CH: "スイス", CI: "コートジボワール", CK: "クック諸島", CL: "チリ",
  CM: "カメルーン", CN: "中国", CO: "コロンビア", CR: "コスタリカ", CU: "キューバ",
  CV: "カーボベルデ", CW: "キュラソー", CX: "クリスマス島", CY: "キプロス", CZ: "チェコ",
  DE: "ドイツ", DJ: "ジブチ", DK: "デンマーク", DM: "ドミニカ国", DO: "ドミニカ共和国",
  DZ: "アルジェリア", EC: "エクアドル", EE: "エストニア", EG: "エジプト", EH: "西サハラ",
  ER: "エリトリア", ES: "スペイン", ET: "エチオピア", FI: "フィンランド", FJ: "フィジー",
  FK: "フォークランド諸島", FM: "ミクロネシア連邦", FO: "フェロー諸島", FR: "フランス", GA: "ガボン",
  GB: "イギリス", GD: "グレナダ", GE: "ジョージア", GF: "仏領ギアナ", GG: "ガーンジー",
  GH: "ガーナ", GI: "ジブラルタル", GL: "グリーンランド", GM: "ガンビア", GN: "ギニア",
  GP: "グアドループ", GQ: "赤道ギニア", GR: "ギリシャ", GS: "サウスジョージア・サウスサンドウィッチ諸島", GT: "グアテマラ",
  GU: "グアム", GW: "ギニアビサウ", GY: "ガイアナ", HK: "香港", HM: "ハード島・マクドナルド諸島",
  HN: "ホンジュラス", HR: "クロアチア", HT: "ハイチ", HU: "ハンガリー", ID: "インドネシア",
  IE: "アイルランド", IL: "イスラエル", IM: "マン島", IN: "インド", IO: "英領インド洋地域",
  IQ: "イラク", IR: "イラン", IS: "アイスランド", IT: "イタリア", JE: "ジャージー",
  JM: "ジャマイカ", JO: "ヨルダン", JP: "日本", KE: "ケニア", KG: "キルギス",
  KH: "カンボジア", KI: "キリバス", KM: "コモロ", KN: "セントクリストファー・ネイビス", KP: "北朝鮮",
  KR: "韓国", KW: "クウェート", KY: "ケイマン諸島", KZ: "カザフスタン", LA: "ラオス",
  LB: "レバノン", LC: "セントルシア", LI: "リヒテンシュタイン", LK: "スリランカ", LR: "リベリア",
  LS: "レソト", LT: "リトアニア", LU: "ルクセンブルク", LV: "ラトビア", LY: "リビア",
  MA: "モロッコ", MC: "モナコ", MD: "モルドバ", ME: "モンテネグロ", MF: "サン・マルタン",
  MG: "マダガスカル", MH: "マーシャル諸島", MK: "北マケドニア", ML: "マリ", MM: "ミャンマー",
  MN: "モンゴル", MO: "マカオ", MP: "北マリアナ諸島", MQ: "マルティニーク", MR: "モーリタニア",
  MS: "モントセラト", MT: "マルタ", MU: "モーリシャス", MV: "モルディブ", MW: "マラウイ",
  MX: "メキシコ", MY: "マレーシア", MZ: "モザンビーク", NA: "ナミビア", NC: "ニューカレドニア",
  NE: "ニジェール", NF: "ノーフォーク島", NG: "ナイジェリア", NI: "ニカラグア", NL: "オランダ",
  NO: "ノルウェー", NP: "ネパール", NR: "ナウル", NU: "ニウエ", NZ: "ニュージーランド",
  OM: "オマーン", PA: "パナマ", PE: "ペルー", PF: "仏領ポリネシア", PG: "パプアニューギニア",
  PH: "フィリピン", PK: "パキスタン", PL: "ポーランド", PM: "サンピエール・ミクロン", PN: "ピトケアン諸島",
  PR: "プエルトリコ", PS: "パレスチナ", PT: "ポルトガル", PW: "パラオ", PY: "パラグアイ",
  QA: "カタール", RE: "レユニオン", RO: "ルーマニア", RS: "セルビア", RU: "ロシア",
  RW: "ルワンダ", SA: "サウジアラビア", SB: "ソロモン諸島", SC: "セーシェル", SD: "スーダン",
  SE: "スウェーデン", SG: "シンガポール", SH: "セントヘレナ", SI: "スロベニア", SJ: "スバールバル諸島・ヤンマイエン島",
  SK: "スロバキア", SL: "シエラレオネ", SM: "サンマリノ", SN: "セネガル", SO: "ソマリア",
  SR: "スリナム", SS: "南スーダン", ST: "サントメ・プリンシペ", SV: "エルサルバドル", SX: "シント・マールテン",
  SY: "シリア", SZ: "エスワティニ", TC: "タークス・カイコス諸島", TD: "チャド", TF: "仏領南方・南極地域",
  TG: "トーゴ", TH: "タイ", TJ: "タジキスタン", TK: "トケラウ", TL: "東ティモール",
  TM: "トルクメニスタン", TN: "チュニジア", TO: "トンガ", TR: "トルコ", TT: "トリニダード・トバゴ",
  TV: "ツバル", TW: "台湾", TZ: "タンザニア", UA: "ウクライナ", UG: "ウガンダ",
  UM: "合衆国領有小離島", US: "アメリカ", UY: "ウルグアイ", UZ: "ウズベキスタン", VA: "バチカン",
  VC: "セントビンセント・グレナディーン", VE: "ベネズエラ", VG: "英領バージン諸島", VI: "米領バージン諸島", VN: "ベトナム",
  VU: "バヌアツ", WF: "ウォリス・フツナ", WS: "サモア", YE: "イエメン", YT: "マヨット",
  ZA: "南アフリカ", ZM: "ザンビア", ZW: "ジンバブエ",
};

/** 중국어 간체 통칭. COUNTRY_KO 와 같은 키·같은 순서. */
export const COUNTRY_ZH: Record<string, string> = {
  AD: "安道尔", AE: "阿联酋", AF: "阿富汗", AG: "安提瓜和巴布达", AI: "安圭拉",
  AL: "阿尔巴尼亚", AM: "亚美尼亚", AO: "安哥拉", AQ: "南极洲", AR: "阿根廷",
  AS: "美属萨摩亚", AT: "奥地利", AU: "澳大利亚", AW: "阿鲁巴", AX: "奥兰群岛",
  AZ: "阿塞拜疆", BA: "波斯尼亚和黑塞哥维那", BB: "巴巴多斯", BD: "孟加拉国", BE: "比利时",
  BF: "布基纳法索", BG: "保加利亚", BH: "巴林", BI: "布隆迪", BJ: "贝宁",
  BL: "圣巴泰勒米", BM: "百慕大", BN: "文莱", BO: "玻利维亚", BQ: "荷兰加勒比区",
  BR: "巴西", BS: "巴哈马", BT: "不丹", BW: "博茨瓦纳", BY: "白俄罗斯",
  BZ: "伯利兹", CA: "加拿大", CC: "科科斯群岛", CD: "刚果民主共和国", CF: "中非共和国",
  CG: "刚果共和国", CH: "瑞士", CI: "科特迪瓦", CK: "库克群岛", CL: "智利",
  CM: "喀麦隆", CN: "中国", CO: "哥伦比亚", CR: "哥斯达黎加", CU: "古巴",
  CV: "佛得角", CW: "库拉索", CX: "圣诞岛", CY: "塞浦路斯", CZ: "捷克",
  DE: "德国", DJ: "吉布提", DK: "丹麦", DM: "多米尼克", DO: "多米尼加共和国",
  DZ: "阿尔及利亚", EC: "厄瓜多尔", EE: "爱沙尼亚", EG: "埃及", EH: "西撒哈拉",
  ER: "厄立特里亚", ES: "西班牙", ET: "埃塞俄比亚", FI: "芬兰", FJ: "斐济",
  FK: "福克兰群岛", FM: "密克罗尼西亚", FO: "法罗群岛", FR: "法国", GA: "加蓬",
  GB: "英国", GD: "格林纳达", GE: "格鲁吉亚", GF: "法属圭亚那", GG: "根西岛",
  GH: "加纳", GI: "直布罗陀", GL: "格陵兰", GM: "冈比亚", GN: "几内亚",
  GP: "瓜德罗普", GQ: "赤道几内亚", GR: "希腊", GS: "南乔治亚和南桑威奇群岛", GT: "危地马拉",
  GU: "关岛", GW: "几内亚比绍", GY: "圭亚那", HK: "香港", HM: "赫德岛和麦克唐纳群岛",
  HN: "洪都拉斯", HR: "克罗地亚", HT: "海地", HU: "匈牙利", ID: "印度尼西亚",
  IE: "爱尔兰", IL: "以色列", IM: "马恩岛", IN: "印度", IO: "英属印度洋领地",
  IQ: "伊拉克", IR: "伊朗", IS: "冰岛", IT: "意大利", JE: "泽西岛",
  JM: "牙买加", JO: "约旦", JP: "日本", KE: "肯尼亚", KG: "吉尔吉斯斯坦",
  KH: "柬埔寨", KI: "基里巴斯", KM: "科摩罗", KN: "圣基茨和尼维斯", KP: "朝鲜",
  KR: "韩国", KW: "科威特", KY: "开曼群岛", KZ: "哈萨克斯坦", LA: "老挝",
  LB: "黎巴嫩", LC: "圣卢西亚", LI: "列支敦士登", LK: "斯里兰卡", LR: "利比里亚",
  LS: "莱索托", LT: "立陶宛", LU: "卢森堡", LV: "拉脱维亚", LY: "利比亚",
  MA: "摩洛哥", MC: "摩纳哥", MD: "摩尔多瓦", ME: "黑山", MF: "法属圣马丁",
  MG: "马达加斯加", MH: "马绍尔群岛", MK: "北马其顿", ML: "马里", MM: "缅甸",
  MN: "蒙古", MO: "澳门", MP: "北马里亚纳群岛", MQ: "马提尼克", MR: "毛里塔尼亚",
  MS: "蒙特塞拉特", MT: "马耳他", MU: "毛里求斯", MV: "马尔代夫", MW: "马拉维",
  MX: "墨西哥", MY: "马来西亚", MZ: "莫桑比克", NA: "纳米比亚", NC: "新喀里多尼亚",
  NE: "尼日尔", NF: "诺福克岛", NG: "尼日利亚", NI: "尼加拉瓜", NL: "荷兰",
  NO: "挪威", NP: "尼泊尔", NR: "瑙鲁", NU: "纽埃", NZ: "新西兰",
  OM: "阿曼", PA: "巴拿马", PE: "秘鲁", PF: "法属波利尼西亚", PG: "巴布亚新几内亚",
  PH: "菲律宾", PK: "巴基斯坦", PL: "波兰", PM: "圣皮埃尔和密克隆", PN: "皮特凯恩群岛",
  PR: "波多黎各", PS: "巴勒斯坦", PT: "葡萄牙", PW: "帕劳", PY: "巴拉圭",
  QA: "卡塔尔", RE: "留尼汪", RO: "罗马尼亚", RS: "塞尔维亚", RU: "俄罗斯",
  RW: "卢旺达", SA: "沙特阿拉伯", SB: "所罗门群岛", SC: "塞舌尔", SD: "苏丹",
  SE: "瑞典", SG: "新加坡", SH: "圣赫勒拿", SI: "斯洛文尼亚", SJ: "斯瓦尔巴和扬马延",
  SK: "斯洛伐克", SL: "塞拉利昂", SM: "圣马力诺", SN: "塞内加尔", SO: "索马里",
  SR: "苏里南", SS: "南苏丹", ST: "圣多美和普林西比", SV: "萨尔瓦多", SX: "荷属圣马丁",
  SY: "叙利亚", SZ: "斯威士兰", TC: "特克斯和凯科斯群岛", TD: "乍得", TF: "法属南部领地",
  TG: "多哥", TH: "泰国", TJ: "塔吉克斯坦", TK: "托克劳", TL: "东帝汶",
  TM: "土库曼斯坦", TN: "突尼斯", TO: "汤加", TR: "土耳其", TT: "特立尼达和多巴哥",
  TV: "图瓦卢", TW: "台湾", TZ: "坦桑尼亚", UA: "乌克兰", UG: "乌干达",
  UM: "美国本土外小岛屿", US: "美国", UY: "乌拉圭", UZ: "乌兹别克斯坦", VA: "梵蒂冈",
  VC: "圣文森特和格林纳丁斯", VE: "委内瑞拉", VG: "英属维尔京群岛", VI: "美属维尔京群岛", VN: "越南",
  VU: "瓦努阿图", WF: "瓦利斯和富图纳", WS: "萨摩亚", YE: "也门", YT: "马约特",
  ZA: "南非", ZM: "赞比亚", ZW: "津巴布韦",
};

/**
 * 타임존이 여럿인 나라의 대표(인구 최다 지역). 패키지 목록은 알파벳순이라 첫 항목이
 * 대표가 아니다(러시아 → Asia/Anadyr). 표에 없는 다중 타임존 국가는 첫 항목으로 물러선다.
 */
export const DEFAULT_ZONE: Record<string, string> = {
  AR: "America/Argentina/Buenos_Aires",
  AU: "Australia/Sydney",
  BR: "America/Sao_Paulo",
  CA: "America/Toronto",
  CD: "Africa/Lagos",
  CL: "America/Santiago",
  CN: "Asia/Shanghai",
  CY: "Asia/Nicosia",
  DE: "Europe/Berlin",
  EC: "America/Guayaquil",
  ES: "Europe/Madrid",
  GL: "America/Nuuk",
  ID: "Asia/Jakarta",
  KI: "Pacific/Tarawa",
  KZ: "Asia/Almaty",
  MN: "Asia/Ulaanbaatar",
  MX: "America/Mexico_City",
  MY: "Asia/Singapore",
  NZ: "Pacific/Auckland",
  PF: "Pacific/Tahiti",
  PG: "Pacific/Port_Moresby",
  PT: "Europe/Lisbon",
  RU: "Europe/Moscow",
  UA: "Europe/Kyiv",
  US: "America/New_York",
  UZ: "Asia/Tashkent",
  VN: "Asia/Ho_Chi_Minh",
};

/** 패키지가 아는 ISO alpha-2 코드인가(대문자만). */
export function isCountryCode(v: string): boolean {
  return getCountry(v) !== null;
}

/**
 * 그 나라의 IANA 타임존 목록(패키지 순서 = 알파벳순). 모르는 코드면 빈 배열.
 *
 * 패키지 원본 그대로다 — 이 런타임의 ICU 가 모르는 새 존(2025 년에 생긴 America/Coyhaique 등)도
 * 들어 있다. 브라우저와 서버의 ICU 가 달라서, 브라우저가 보여 준 존을 서버가 거부하면 사용자가
 * 복구할 길이 없다. 그래서 검증은 이 목록(패키지)으로 하고, 계산에 쓸 때 resolveTimeZone 이
 * 런타임이 모르는 존을 그 나라 대표 타임존으로 접는다.
 */
export function countryTimeZones(code: string): string[] {
  return getCountry(code)?.timezones ?? [];
}

/** 나라만 골랐을 때 쓸 타임존 — 이 런타임의 Intl 이 아는 것만. 모르는 코드·전부 모르면 null. */
export function defaultTimeZone(code: string): string | null {
  const zones = countryTimeZones(code);
  const preferred = DEFAULT_ZONE[code];
  if (preferred && zones.includes(preferred) && isValidTimeZone(preferred)) return preferred;
  return zones.find(isValidTimeZone) ?? null;
}

/**
 * 저장·계산에 쓸 타임존. 이 런타임이 아는 이름이면 그대로, 모르면(브라우저가 더 새 tz 를 알 때)
 * 그 나라 대표 타임존으로 접는다 — 새 존은 기존 존에서 갈라져 나온 것이라 분기 전 출생의
 * 오프셋은 같다. 접을 것도 없으면 null.
 */
export function resolveTimeZone(code: string, timeZone: string): string | null {
  if (isValidTimeZone(timeZone)) return timeZone;
  const fallback = defaultTimeZone(code);
  if (fallback) {
    console.warn(`[countries] 런타임이 모르는 타임존 ${timeZone} (${code}) → ${fallback} 로 접음`);
  }
  return fallback;
}

/** 화면 라벨. ko·ja·zh 는 우리 표, en 은 패키지 영어명. 모르는 코드는 코드 그대로. */
export function countryLabel(code: string, locale: Locale): string {
  switch (locale) {
    case "ko":
      return COUNTRY_KO[code] ?? code;
    case "ja":
      return COUNTRY_JA[code] ?? code;
    case "zh":
      return COUNTRY_ZH[code] ?? code;
    default:
      return getCountry(code)?.name ?? code;
  }
}

export interface CountryEntry {
  code: string;
  /** 네 언어 이름. 콤보박스가 화면 언어·영어로 검색하고 화면 언어 이름순으로 세운다. */
  label: Record<Locale, string>;
}

let cached: CountryEntry[] | null = null;

/**
 * 고를 수 있는 나라 전부, 한국어 이름순(다른 언어의 순서는 filterCountries 가 세운다).
 * 타임존이 하나도 없는 나라(허드 맥도널드 제도)는 뺀다 — 골라도 저장할 타임존이 없다.
 */
export function listCountries(): CountryEntry[] {
  if (!cached) {
    cached = Object.values(getAllCountries())
      .filter((c) => c.timezones.length > 0)
      .map((c) => ({
        code: c.id,
        label: {
          ko: COUNTRY_KO[c.id] ?? c.id,
          ja: COUNTRY_JA[c.id] ?? c.id,
          en: c.name,
          zh: COUNTRY_ZH[c.id] ?? c.id,
        },
      }))
      .sort((a, b) => a.label.ko.localeCompare(b.label.ko, "ko"));
  }
  return cached;
}
