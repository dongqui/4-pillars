# 시장 운영 (P6) 설계

날짜: 2026-11-18
상태: 사용자가 질문 없이 진행을 지시했다("P6 하고 품질 확인"). 아래 결정은 전부 **작성자 판단**이고, 사용자가 확인해야 하는 것은 §8 에 모았다.
로드맵 `2026-10-20-global-roadmap.md` 의 P6. P1~P4 는 main 에 있고, P5(Paddle)는 브랜치 `claude/paddle-payments-b858c8` 에 구현돼 머지 전이다.

## 목표

`/ja` `/en` `/zh` 방문자가 가입·결제 앞에서 만나는 "운영" 면을 그 시장에 맞춘다: 로그인 공급자, 법률 페이지, 사업자 표기, 검색 노출. 한국어 사용자가 보는 것은 법률 문서의 결제 조항 한 줄 말고는 그대로다.

## 비목표

- 새 로그인 수단(이메일 링크·Apple·WeChat). 노출만 다룬다.
- 사용자에게 가는 메일. **지금 없다** — 문의 접수 시 운영자에게 가는 알림(`src/lib/support/mailer.ts`) 하나뿐이라 옮길 템플릿이 없다. 결제 영수증은 포트원·Paddle 이 보낸다.
- 서비스명 변경. ko "프로젝트 사주", ja·en·zh "Project Saju" 를 유지한다.
- 공유 이미지(OG 이미지) 제작. 글자 메타만 넣는다.
- 각국 법률 검토. 이 문서들은 **초안**이다(§8).

## 안티목표

- 일본어 화면의 약관이 한국어로 나온다(지금 상태).
- 한 언어의 법률 문서가 빠졌는데 빌드가 통과한다.
- 설정 안 된 공급자의 로그인 버튼이 보인다.
- 모든 페이지가 `/ja` 를 자기 대체 URL 로 주장한다(P1 스펙이 레이아웃 수준 hreflang 을 금지한 이유).

## 1. 로그인 공급자 노출

`src/lib/auth/exposure.ts`:

```ts
export const LOGIN_PROVIDERS: Record<Locale, readonly ProviderId[]> = {
  ko: ["kakao", "google"],   // 지금 화면 그대로
  ja: ["line", "google"],
  en: ["google"],
  zh: ["google"],
};
export function loginProvidersFor(locale, env = process.env): ProviderId[]
```

- `loginProvidersFor` 는 표에서 **클라이언트 ID env 가 있는 공급자만** 남긴다(`PROVIDERS[id].clientIdEnv`) — 로그인 라우트가 여는 기준과 같다. 시크릿은 보지 않는다: 카카오는 시크릿 없이 도는 설정이라 시크릿까지 요구하면 되는 버튼이 사라진다(리뷰 반영). LINE 키가 배포 환경에 없으면 ja 는 Google 만 보인다 — 눌러서 500 나는 버튼보다 낫다.
- ko 에 LINE 을 넣지 않는다. 로드맵은 "LINE 은 ko·ja" 라고 적었지만 사용자가 2026-09-10 에 ko 로그인에서 LINE 을 뺐다(`e28dbb1`). ko 는 건드리지 않는다는 원칙이 이긴다. 표 한 줄이라 뒤집기 쉽다.
- 노출은 화면만 가른다. `/api/auth/login/[provider]` 는 지금처럼 등록된 공급자를 다 받는다(카카오 계정이 있는 사람이 /ja 에서 직접 주소로 들어오는 것을 막을 이유가 없다).
- 로그인 페이지의 인라인 공급자 목록(`page.tsx` 의 `PROVIDERS` 배열)을 `_components/providers.tsx` 의 `PROVIDER_CONFIG`(이미 kakao·line·google 아이콘·색이 있다)로 바꾼다. `apple` 은 등록된 공급자가 아니라 타입·설정·사전에서 뺀다. 로그인 화면 아래 "이용약관·개인정보 처리방침" 이 `href="#"` 로 죽어 있던 것을 실제 문서로 건다.

## 2. 법률 문서 — 언어별

문서 넷: **약관**(`/terms`) · **개인정보처리방침**(`/privacy`) · **사업자정보**(`/business`) · **환불정책**(`/refund`, 새로).

- 본문은 `src/app/[locale]/(legal)/_content/<doc>/{ko,ja,en,zh}.tsx`. 각 파일은 `LegalDoc = { title; updatedAt; description; Body: () => ReactNode }` 를 내보내고, `_content/<doc>/index.ts` 가 `Record<Locale, LegalDoc>` 로 묶는다 — 한 언어가 빠지면 컴파일 에러다. 페이지는 `params.locale` 로 하나를 골라 `LegalPage` 에 넣는다(`_lib/route.tsx` 의 `legalMetadata`·`renderLegal`). 번역본이 원문과 같은 뼈대인지는 테스트가 조·항목 수(`h2`·`li`·`p`·`strong`)로 본다.
- ko 본문은 지금 `page.tsx` 의 JSX 를 **그대로 옮긴다**. 바꾸는 것은 결제 조항 두 곳뿐이다(아래).
- ja·en·zh 는 ko 의 **같은 내용을 옮긴 번역**이다. 머리에 "이 문서는 번역본이며 한국어 본이 우선한다" 한 줄을 둔다(`legal` 사전의 `translationNote`). 법 조문 인용(전자상거래법 제17조 등)은 한국 법 이름을 그 언어로 풀어 적고 준거법이 대한민국임을 유지한다.
- **결제 조항**: 해외 시장은 Paddle 이 판매자(Merchant of Record)다. 네 언어 모두에 넣는다 — 약관 제4조에 "원화가 아닌 통화(엔·달러) 결제는 Paddle.com 이 판매자(Merchant of Record)로서 처리한다", 개인정보 위탁 목록에 "Paddle(영국): 원화 외 통화 결제·환불 처리". 기준이 지역이 아니라 **통화**인 것은 P5 의 시장 매핑이 그렇기 때문이다(언어 → 통화 → 제공자: ko→KRW→포트원, ja→JPY·en/zh→USD→Paddle). ko 문서의 `updatedAt` 은 2026-11-18 로 올린다. **그래서 P6 는 P5 가 머지된 뒤에 머지한다**(Paddle 이 실제로 결제를 받기 전에 약관이 먼저 말하면 거짓이 된다).
- 약관 제5조(청약철회 제한 + 회사 귀책 전액 환불)는 바꾸지 않는다 — 2026-10-02 부분 환불 스펙이 "바꾸지 않는다" 로 정했다.
- **환불정책**은 이미 화면이 말하고 있는 규칙을 한 페이지로 옮긴 것이다(결제 화면 `refundNote`, 환불 탭 정책 두 줄): 결제일로부터 7일 이내 · 쓰지 않은 이용권만 · 쓴 장수는 그 통화의 한 장 가격으로 계산 · 보너스 장수는 환불 없음 · 회사 귀책은 전액 · 신청은 메뉴의 환불 요청 또는 문의 메일 · 해외 결제의 환불은 Paddle 을 통해 원 결제수단으로. Paddle 운영 심사가 환불정책 URL 을 요구한다.
- **사업자정보**: 같은 주소 `/business` 가 언어마다 다르게 그린다. ko 는 지금 표 그대로. ja 는 제목이 「特定商取引法に基づく表記」이고 일본 통신판매 표기 항목을 채운다(販売業者·運営統括責任者·所在地·電話番号·メールアドレス·販売価格·商品代金以外の必要料金·支払方法·支払時期·商品の引渡時期·返品・キャンセル). en·zh 는 "Business information" 표.
- `LegalPage` 의 "최종 개정일" 라벨, 번역본 안내, 문서 이름(푸터·문서 아래 목록)은 새 사전 `src/i18n/messages/legal/{ko,ja,en,zh}.ts`. 문서 제목·메타 설명은 본문과 같이 `LegalDoc` 에 있다. `LegalPage` 는 문서 아래에 네 문서로 가는 링크를 단다.
- 각 법률 페이지는 `generateMetadata` 로 그 언어의 제목·설명과 §4 의 대체 URL 을 낸다.

## 3. 사업자 표기

`src/lib/company.ts` 에 `companyFor(locale)`. ko 는 `COMPANY` 그대로, 나머지는 로마자 표기(`COMPANY_INTL`): 상호 `Project N`, 대표 `Dongjin Kim`, 주소의 로마자 표기, 전화 `+82-70-8095-3631`(`tel:` 에 그대로 쓰는 꼴), 통신판매업 신고번호도 지역명을 로마자로(`2026-Gyeonggi-Icheon-0577`) — 번역본 화면에 한글이 한 글자도 남지 않게 했고, 조회는 사업자등록번호로 한다. 랜딩 푸터(`FooterCta`)와 사업자정보 페이지가 이걸 읽는다. 푸터에 환불정책 링크를 네 언어 모두에 더하고, 사업자정보 링크는 **ko 밖에서만** 단다 — ko 는 2026-08-13 에 "링크 대신 푸터에 직접 노출" 로 정했고(`4c6088b`), 다른 언어는 푸터 표기가 로마자 요약이고 일본어 特定商取引法 표기처럼 그 페이지에만 있는 항목이 있다.

## 4. 검색 노출

- `src/lib/site.ts`: `SITE_URL = "https://www.project-saju.com"`(apex 는 www 로 308 이라 정식 주소는 www 다).
- `src/i18n/seo.ts`: `HREFLANG: Record<Locale, string> = { ko: "ko", ja: "ja", en: "en", zh: "zh-Hans" }`, `alternatesFor(locale, path)` 가 `{ canonical, languages }` 를 준다. `languages` 는 네 언어의 같은 자리 + `x-default`(= ko). 절대 URL 로 낸다.
- 루트 레이아웃 메타: `metadataBase`, `openGraph`(type·siteName·locale 만), `twitter.card = "summary"`. og 제목·설명은 두지 않는다 — 레이아웃의 openGraph 는 페이지가 통째로 물려받아 공유 지도·약관의 미리보기가 사이트 제목으로 덮인다(리뷰 반영). **`alternates` 는 레이아웃에 넣지 않는다**(P1 결정). 랜딩과 법률 페이지 넷만 페이지에서 `alternatesFor` 를 낸다.
- `src/app/sitemap.ts`: 공개 페이지(랜딩·terms·privacy·refund·business) × 네 언어, 항목마다 `alternates.languages`. `src/app/robots.ts`: 전부 허용, `/api/` 와 로그인 뒤 화면(`/{locale}/{home,report,reveal,checkout,consult,flow,match,funnel,login}`)은 막고 사이트맵 주소를 적는다. `map` 은 막지 않는다 — Disallow 는 접두사라 공유 지도(`/map/<share>`, 로그인 없이 열리고 스스로 noindex)까지 막혀 그 noindex 를 못 읽게 된다(리뷰 반영). 테스트가 `[locale]` 아래 폴더 전부를 "막는다" 와 "페이지가 직접 noindex" 둘 중 하나로 분류하게 강제한다. proxy 의 matcher 가 점이 든 경로를 건너뛰므로 `/sitemap.xml`·`/robots.txt` 는 언어 리디렉션을 타지 않는다.

## 5. 테스트

- `exposure`: 표가 네 언어를 갖고, env 가 없는 공급자는 빠진다, ko 는 kakao·google 순서.
- 법률: 네 문서 × 네 언어가 렌더되고(빈 본문 없음), ja·en·zh 본문에 한글이 없다(사업자 고유값 제외 — `COMPANY` 의 한글 값은 ko 만 쓴다), 네 언어 모두 Paddle·회사 귀책 환불·문의 메일을 담는다, ko 약관의 기존 단언(청약철회·즉시 제공·회사의 귀책)이 그대로 통과한다, ja 사업자정보에 특상법 항목 열하나가 다 있다.
- `legal` 사전: `expectParity`.
- `seo`: `alternatesFor("ja", "/terms")` 의 canonical·languages·x-default, zh 는 `zh-Hans`. 사이트맵: 5 × 4 = 20 항목, 전부 `SITE_URL` 로 시작, 항목마다 대체 URL 다섯. robots: `/api/` 와 `/ja/home` 이 막히고 `/ja/terms` 는 안 막힌다.
- lint · typecheck · test · build. 공개 페이지라 dev 서버에서 `/ja/terms`·`/ja/business`·`/en/refund`·`/ja/login`·`/sitemap.xml`·`/robots.txt` 를 직접 연다.

## 6. 순서

seo·site → sitemap·robots·레이아웃 메타 → 로그인 노출 → 사업자 표기·legal 사전 → 법률 문서 넷 × 네 언어 → 푸터 링크 → 문서·검증.

## 7. 알려진 트레이드오프

- 번역본 법률 문서는 한국 법 기준 문서를 옮긴 것이다. GDPR(EU)·APPI(일본)·PIPL(중국) 이 요구하는 고유 항목(법적 근거, 국외 이전 고지, 대리인 등)은 담지 않았다.
- 特定商取引法 표기는 Paddle 이 판매자인 구조에서 누구 이름으로 적을지가 법적으로 갈린다. 운영자(Project N) 정보로 적고 결제는 Paddle 이 대행한다고 밝혔다.
- hreflang 의 `x-default` 를 ko 로 두었다. `/` 는 접속 위치로 리디렉션하는 주소라 그쪽을 가리키는 편이 더 정확할 수 있다.

## 8. 사용자가 확인해야 하는 것

1. **중국어 시장의 로그인.** zh 는 Google 뿐인데 중국 본토에서는 Google 이 막혀 있다. 본토 사용자는 지금 가입할 방법이 없다. 이메일 링크 로그인(Resend 가 이미 있다)이나 Apple 로그인이 후속 후보다.
2. **LINE 로그인이 실제로 되는지.** 코드와 로컬 키는 있지만 9월에 화면에서 뺀 뒤로 운영에서 검증된 적이 없다. LINE 개발자 콘솔의 콜백 URL 과 Vercel 의 `LINE_CLIENT_ID`·`LINE_CLIENT_SECRET` 을 확인해야 ja 에 버튼이 뜬다.
3. **로마자 표기.** 상호 `Project N`, 대표 `Dongjin Kim`, 주소 표기가 맞는지.
4. **법률 문서는 초안이다.** 특히 일본 特定商取引法 표기와 영문 약관은 공개 전에 전문가 검토를 권한다.
5. **ko 약관·개인정보처리방침에 Paddle 문장이 들어가고 개정일이 바뀐다.**
6. **약관 제4·5조가 이용권 이전의 말투다.** "리포트의 잠금 해제는 유료", "결제 완료와 동시에 전체가 즉시 제공" 은 한 번 결제로 리포트가 열리던 때의 문장이고, 지금은 이용권을 사서 쓸 때 열린다. 새 환불정책 페이지는 지금 규칙(7일·미사용·장당 차감)을 적었고 약관은 손대지 않았다 — 두 문서가 어긋나 보일 수 있어 약관을 이용권 기준으로 다듬을지 정해야 한다.
7. **환불정책의 한 장 가격(1,000원·150엔·1달러)은 P5 가격표의 값을 옮겨 적은 것이다.** → P5 머지 뒤 테스트로 묶었다(`content.test.tsx` 가 네 언어 문서를 `unitPrice`·`REFUND_WINDOW_DAYS` 에 대조). 가격표나 기한을 바꾸면 테스트가 이 문서를 가리킨다.
8. **ja·en·zh 환불 탭의 "1,000 KRW each" 문구**는 P5 가 통화별로 고친다(P6 범위 밖). → P5 머지로 해소: `support.refund.policy(unit)` 가 그 결제 통화의 한 장 가격을 받는다.
9. **해외에 있는 카카오 사용자.** 접속 위치로 `/en`·`/ja` 에 떨어진 한국 사용자는 카카오 버튼을 못 본다. Google 로 들어오면 계정이 하나 더 생길 수 있고, 로그인 화면에는 언어 전환기가 없다. 로그인 화면에 언어 전환기를 두거나 "다른 방법으로 로그인" 을 여는 것이 후속 후보다.
