# 영어 문구 품질 검토 (en vs ko)

검토 범위: `src/i18n/messages/*/en.ts` 22개 네임스페이스 전부(characters 60종 전수), 법률 문서 4종(`(legal)/_content/*/en.tsx`), LLM 문체 지침·예시(`style/en.ts`, saju·matches·flows `examples.ts`, flows `v2/prompts.ts`, `consultations/prompt.ts`), 샘플 출력(`docs/superpowers/outputs/2026-10-24-llm-locale-samples.md` 의 `## en`). 레포 파일은 고치지 않았다.

## 총평

- **UI 사전 — 대체로 자연스러움.** 문법 오류나 깨진 복수형은 거의 없고(`tickets()` 헬퍼, `1 person / n people` 처리 양호), relations·map·report 제목은 현지 서비스 수준이다. 다만 ① `flow` 네임스페이스와 characters 의 칩(chips)에 직역이 몰려 있고("Home · care", "Long breath", "Points of the year"), ② 같은 개념의 표기가 갈리며(Log in/Sign in, Unlock/Open, profile/chart/saved people), ③ 한국식 관습이 남아 있다(가운뎃점 `A · B` 를 "또는"으로 쓰기, `Y/M/D` 단위 접미사, `1993.06.14`, 물결표 범위, KRW·카카오 결제 문구).
- **법률 문서 — 대체로 자연스러움(번역문임은 드러남).** 문장은 명료하고 Paddle 심사자가 읽기에 막히는 곳은 적다. 걸리는 것은 한국 법률어 직역("simple payment", "attributable to the Company", "Entrusted Processing", "Withdrawal")과, 번역이 아니라 원문 구조의 문제인 약관 제5조(결제 즉시 리포트 제공 → 환불 제한)와 환불정책(미사용 이용권 7일 환불)의 불일치다.
- **LLM 지침·예시·샘플 — 대체로 자연스러움, 단 흐름(flow) 예시는 번역투가 강함.** saju·matches 예시는 영어로 새로 쓴 글처럼 읽힌다("Reads the room first and moves second"). 반면 flows v1 월별 예시와 v2 `EN_EXAMPLES` 는 한국어를 줄 단위로 옮긴 글이다("becomes familiar in the hands", "only after sharing does the breathing ease", "Weight falls on…").
- **가장 큰 한 가지:** `style/en.ts` 가 리포트에서 "you" 를 금지한다. 그 결과 샘플이 "That makes the person dependable", "People around this kind of temperament" 처럼 남 얘기하듯 돌려 말한다. 같은 샘플에서 "you" 를 쓴 상담(consult.first)이 가장 자연스럽게 읽힌다. 영어권 자기이해 서비스는 거의 예외 없이 "you" 로 말한다 — 캐릭터 카드(UI)는 이미 "you" 다.
- **용어:** Day Master·Ten Gods·Five Elements·Heavenly Stems/Earthly Branches·십성 개별 이름(Rob Wealth, Seven Killings…)은 영어권 BaZi 독자가 아는 표준 표기다. 약한 곳은 대운("ten-year luck" — 통용어는 Luck Pillars), 육합("Six Harmony" 단수), 그리고 천간·지지·六合·沖 을 한자 그대로 노출하는 부분이다.
- 과장된 점술 보장 표현, 느낌표 남발, 귀여운 말투는 발견하지 못했다. 톤은 서구권 자기이해 제품에 맞다.

## 고쳐야 하는 것

| 위치(file → key path or line) | 지금 문장 | 문제(한국어 설명) | 고친 문장 | 등급(A~E) |
|---|---|---|---|---|
| `flow/en.ts` → `relationship.crushing` | `"Crushing"` | 썸(서로 알아가는 단계)인데 "Crushing" 은 짝사랑 중이거나 형용사 "압도적인"으로 읽힌다. 단독 라벨로 뜻이 안 선다. | `"Talking to someone"` | A |
| `flow/en.ts` → `career.home_care` | `"Home · care"` | 가사·돌봄의 뜻이 전달되지 않는다. "home care" 는 재택 간병 서비스를 뜻한다. | `"Homemaking or caregiving"` | A |
| `flow/en.ts` → `relationship.partnered` | `"Married · partner"` | 가운뎃점을 "또는"으로 쓰는 것은 한국식. 품사도 안 맞는다. | `"Married or partnered"` | C |
| `checkout/en.ts` → `methods.card.name` | `"Credit · debit card"` | 같은 가운뎃점 문제. | `"Credit or debit card"` | C |
| `home/en.ts` → `remove.note` | `"… A full report opened with a ticket will need to be opened again. This can't be undone."` | 원문은 "이용권을 다시 써야 한다"는 경고인데, 영어는 그냥 다시 누르면 열리는 것처럼 읽힌다. | `"It disappears from your list. Compatibility results you've already seen stay. A full report you unlocked with a ticket would have to be unlocked again. This can't be undone."` | A |
| `support/en.ts` → `refund.pendingTitle` | `"Refund received"` | 환불금을 이미 받은 것으로 읽힌다. 원문은 "접수". | `"Refund request received"` | A |
| `report/en.ts` → `chart.toggle` | `"See the evidence behind my chart"` | 근거 관계가 뒤집혔다. 명식(chart)이 해석의 근거다. | `"See the chart behind this reading"` | A |
| `support/en.ts` → `option.flow` | `` `${year} year ahead` `` | "2027 year ahead" 는 비문. | `` `The year ahead · ${year}` `` | B |
| `support/en.ts` → `refund.policy[1]` | `"Used tickets are counted at 1,000 KRW each, and bonus tickets aren't refunded."` | 원화 금액이 영어 문구에 하드코딩. 환불정책 문서는 "KRW 1,000, JPY 150 or USD 1.00" 로 쓰고 표기 순서도 다르다. | `"Used tickets are counted at the single-ticket price, and bonus tickets aren't refunded."` | E |
| `flow/en.ts` → `monthRange` | `` `${sPhase} ${sM} ~ ${ePhase} ${eM}` `` | 물결표 범위는 한·일 표기. 같은 파일 `range` 는 en dash 를 쓴다. | `` `${sPhase} ${sM} – ${ePhase} ${eM}` `` | D |
| `flow/en.ts` → `start.outcome429` | `"You've hit the hourly limit for creating a year ahead. Please try again in a moment."` | "creating a year ahead" 는 말이 안 되고, 시간당 한도인데 "in a moment" 라고 안내한다. | `"You've reached the hourly limit for year-ahead readings. Please try again later."` | C |
| `flow/en.ts` → `result.error.title` | `"Couldn't create the year"` | "해를 만들지 못했다"는 직역. | `"Couldn't create this reading"` | C |
| `flow/en.ts` → `confirm.lead` | `"… that year's energy, the stretches to watch, and the stretches that flow."` | "stretches that flow" 는 "잘 흐를 시기" 직역. | `"Pick a chart and a year, and we'll lay out that year's energy, the times to be careful, and the times that go smoothly."` | C |
| `flow/en.ts` → `v1.sections.closing` | `"Points of the year"` | "이 해의 포인트" 직역. | `"Key points for the year"` | C |
| `flow/en.ts` → `v1.sections.money` | `"Money & reality"` | "돈과 현실" 직역. | `"Money & practical matters"` | C |
| `flow/en.ts` → `v1.relatingCta` | before `"If someone is on your mind, "` / link `"compatibility"` / after `" looks at the two of you more closely."` | "compatibility looks at…" 는 주어가 어색하다. | before `"If someone is on your mind, a "` / link `"compatibility reading"` / after 그대로 | C |
| `flow/en.ts` → `start.outcome401`, `start.relogin`; `login/en.ts` → `lead1`, `error.oauth`, `review.submit` | `"You've been signed out. Please sign in again."`, `"Sign in again"`, `"Sign in with one tap and start in seconds."`, `"Sign-in failed. Please try again."`, `"Sign in"` | common·menu·landing·report·api 는 전부 "Log in" 인데 여기만 "Sign in". | `"You've been logged out. Please log in again."`, `"Log in again"`, `"Log in with one tap and start in seconds."`, `"Login failed. Please try again."`, `"Log in"` | D |
| `flow/en.ts` → `pay.open`, `pay.title`; `report/en.ts` → `unlockFailed`, `locked.opening` | `"Open with a ticket"`, `` `${year} isn't open yet` ``, `"Couldn't open the report"`, `"Opening…"` | 유료 잠금 해제는 영어로 "unlock". `report.locked.unlock` 은 이미 "Unlock" 인데 나머지가 "open". | `"Unlock with a ticket"`, `` `${year} isn't unlocked yet` ``, `"Couldn't unlock the report"`, `"Unlocking…"` | D |
| `report/en.ts` → `relating.cta.title` | `"Where do the people around you stand with you?"` | "stand with" 는 "내 편인가/관계가 어떤 상태인가"로 읽힌다. home 은 같은 뜻을 자연스럽게 썼다. | `"What role do the people around you play in your life?"` | C |
| `report/en.ts` → `chart.daeun` | `"Ten-year luck · 10-year cycles"` | 같은 말을 두 번 한다. | `"Luck pillars · 10-year cycles"` | C |
| `report/en.ts` → `compat.cta.desc` | `"Enter their date of birth to see the flow between the two of you."` | "흐름" 직역. | `"Enter their date of birth to see how the two of you fit together."` | C |
| `landing/en.ts` → `preview.meta` | `"Jiwoo · Solar 1993.06.14 04:30 · 甲子 Day Pillar"` | 날짜·시각이 한국식. 실제 화면 포맷터(`i18n/format.ts`)는 "June 14, 1993", "4:30 AM" 을 낸다. | `"Jiwoo · Solar June 14, 1993 4:30 AM · 甲子 Day Pillar"` | D |
| `landing/en.ts` → `menu.title` | `` `Start free, then ${price} at a time` `` | "하나씩 1,000원" 직역. "$1 at a time" 은 관용 표현이 아니다. | `` `Start free, then ${price} per reading` `` | C |
| `landing/en.ts` → `catalog.full_report.desc` | `"Your temperament, how you think, your strengths and growth points. How you decide and where you thrive, all at once."` | "growth points" 는 성장 포인트 직역, "all at once" 는 "한 번에 열린다"는 뜻이 안 산다. | `"Your temperament, how you think, your strengths and areas to grow. How you decide and where you thrive, all in one report."` | C |
| `landing/en.ts` → `trust.badges[1].desc` | `"Your birth data is converted exactly by the standard rules."` | 딱딱하고 무엇으로 변환하는지 빠졌다. | `"Your birth date and time are converted to the traditional calendar with precision."` | C |
| `landing/en.ts` → `footer.company.mailOrder`; `business/en.tsx` ROWS | `"Mail-order business"`, `"Mail-order business report number"` | "신고번호"를 "report number" 로 직역. 한국 사이트 영문 표기는 보통 "Mail-order sales registration". | `"Mail-order sales registration"`, `"Mail-order sales registration number"` | C |
| `landing/en.ts` → `footer.company.ceo` | `"CEO"` | 같은 값(`C.ceo`)을 `business/en.tsx` 는 "Representative" 로 부른다. | `"Representative"` | D |
| `common/en.ts` → `terms.tie.육합`; `saju/en.ts` → `tie.육합`, `tie.삼합` | `"Six Harmony"`, `"Three Harmony"` | 단수형은 영어권 표기가 아니다. 통용 표기는 Six Harmonies(또는 Six Combinations), Three Harmonies. | `"Six Harmonies"`, `"Three Harmonies"` | A |
| `loading/en.ts` → `tips[1]` | `"… Knowing the time alone makes the reading much more precise."` | "the time alone" 이 "시간만 알면"과 "시간을 혼자 알면" 두 가지로 읽힌다. | `"Without a birth time, the Hour Pillar can't be set. Just knowing the time makes the reading much more precise."` | C |
| `loading/en.ts` → `presets.match.steps[1].sub` | `"What fills each other in, and what collides"` | 주어가 없는 직역. | `"Where you complete each other, and where you clash"` | C |
| `map/en.ts` → `notes.nickname.beside.yukhap` | `"… Just having them nearby makes you feel backed up."` | "backed up" 은 "막히다/밀리다"로 먼저 읽힌다. | `"… Just having them nearby makes you feel supported."` | C |
| `map/en.ts` → `list.sameDayPillar` | `"Same day pillar as you."` | 다른 곳은 "Day Pillar" 로 대문자. | `"Same Day Pillar as you."` | D |
| `match/en.ts` → `body.friction` | `"Where you rub"` | 어색하고 다르게 읽힐 수 있다. relations 는 "Where you click and where you clash" 를 쓴다. | `"Where you clash"` | C |
| `match/en.ts` → `me.title` | `"Who are you?"` | 영어로는 "당신 누구야?"처럼 들린다. | `"Which one is you?"` | C |
| `match/en.ts` → `me.hint`, `other.hint`, `errors.profileLimit`; `api/en.ts` → `errors.counterpartLimit` | `"Pick from your saved people"`, `"Pick from saved people or enter someone new"`, `"You've reached the limit of 20 saved people. …"`, `` `You can keep up to ${max} unsaved people` `` | "saved people / unsaved people" 는 영어로 이상하다. 다른 곳은 profile. | `"Pick from your saved profiles"`, `"Pick from saved profiles or enter someone new"`, `"You've reached the limit of 20 saved profiles. Turn off 'Save this profile' to use them for this reading only."`, `` `You can keep up to ${max} people without saving them` `` | C/D |
| `match/en.ts` → `form.countryHint` | `"The time zone adjusts the hour pillar. To pick a region, use the full flow."` | "the full flow" 는 내부 용어(퍼널)라 사용자가 모른다. Hour Pillar 대소문자도 다르다. | `"The time zone adjusts the Hour Pillar. To pick a region, use the full birth-details form."` | C |
| `match/en.ts` → `form.hints.time` | `"Enter the time of birth, or tick 'I don't know the time'"` | "tick" 은 영국식. 나머지는 미국식 철자(counselor, favorable). | `"Enter the time of birth, or select 'I don't know the time'"` | D |
| `funnel/en.ts` → `birth.leapHint` | `` `Turn on if you were born in the leap month of month ${month}` `` | "the leap month of month 4" 는 어색하다. | `` `Turn on if you were born in the leap (repeated) month ${month}` `` | B |
| `funnel/en.ts` → `layout.secure` | `"🔒 Your details are stored safely"` | 같은 문구가 `login.secure` 에서는 "stored securely". 보안 맥락은 securely. | `"🔒 Your details are stored securely"` | D |
| `home/en.ts` → `limit`, `identity.full` | `"Your profiles are full. Delete one to save a new one."`, `"Your profiles are full"` | "프로필이 가득 찼어요" 직역. | `"You've reached the profile limit. Delete one to save a new one."`, `"Profile limit reached"` | C |
| `consult/en.ts` → `ticketModal.desc` | `` `… Once open, you can talk up to ${turns} times in it.` `` | "talk up to 10 times in it" 은 직역. | `` `Starting a consultation takes 1 ticket. Once it's open, you can send up to ${turns} messages.` `` | C |
| `consult/en.ts` → `empty.desc` | `"Write down what's on your mind, as it is. We'll sort out an answer based on your chart."` | "as it is", "sort out an answer" 가 직역 느낌. | `"Write down what's on your mind, just as it is. We'll put together an answer based on your chart."` | C |
| `home/en.ts` → `remove.pending`; `match/en.ts` → `cta.pending`, `form.saving`; `map/en.ts` → `add.sending` | `"Deleting..."`, `"Creating..."`, `"Saving..."`, `"Adding"` | 진행 표시가 세 가지 꼴(`...` / `…` / 없음). 나머지는 "Paying…", "Sending…" 처럼 `…`. | `"Deleting…"`, `"Creating…"`, `"Saving…"`, `"Adding…"` | D |
| `flow/en.ts` → `result.limited.title`; `match/en.ts` → `rateLimited.title`; `report/en.ts` → `rateLimited.title` | `"Please come back in a moment"`, `"Please come back in a bit"`, `"Please come back in a little while"` | 같은 한국어("잠시 후에 다시 열어주세요")가 세 가지로 번역됐다. 본문은 한 시간을 말하므로 "in a moment" 는 틀리기도 한다. | 셋 다 `"Please come back a little later"` | D |
| `relations/en.ts` → `types.work` | `label: "Boss & subordinate"`, `roles: ["Boss", "Subordinate"]` | "Subordinate" 는 영어권 제품 UI 에서 쓰지 않는 차가운 말이다. | `label: "Manager & team member"`, `roles: ["Manager", "Team member"]` | C/E |
| `characters/en.ts` → `갑자.shadow` | `"You sometimes wait until you feel full and let a good moment slip by."` | "feel full" 은 "배부르다". 원문은 "충분히 찰 때까지". | `"You sometimes wait until you feel fully ready and let a good moment slip by."` | A |
| `characters/en.ts` → `병자.desc` | `"… You shine, but with the restraint of knowing your place."` | "know your place" 는 "분수를 알아라"는 비하 표현이다. | `"… You shine, but with the restraint of someone who knows their role."` | A |
| `characters/en.ts` → `병술.desc` | `"… Your strength is expression that stains deep rather than burning bright."` | "stain" 은 얼룩. "물들이다"의 좋은 뜻이 안 산다. | `"… Your strength is expression that soaks in deep rather than burning bright."` | C |
| `characters/en.ts` → `임자.desc` | `"Like the sea deep in the night, calm on the surface but wide and deep below. …"` | 주절이 없는 문장 조각. 다른 59개는 전부 "you" 가 주어다. | `"Like the sea deep in the night, you're calm on the surface but wide and deep below. …"` | B |
| `characters/en.ts` → `정축.chips[1]` | `"Long breath"` | "긴 호흡" 직역. 영어로는 지구력의 뜻이 없다. | `"Long-haul stamina"` | C |
| `characters/en.ts` → `기사.hook` | `"Someone time works in favor of"` | 전치사로 끝나 읽다 걸린다. | `"Someone with time on their side"` | C |
| `characters/en.ts` → `기사.chips[1]` | `"Absorbing and engraving"` | "받아 새기는 힘" 직역. | `"Learning that sticks"` | C |
| `characters/en.ts` → `임진.chips[1]`, `chips[2]` | `"A vessel for command"`, `"Latent decisive move"` | "그릇", "승부수" 직역. | `"Built to lead"`, `"An ace held in reserve"` | C |
| `characters/en.ts` → `정유.chips[1]` | `"Fine fingertips"` | "세밀한 손끝" 직역. | `"A fine touch"` | C |
| `characters/en.ts` → `갑인.chips[0]` | `"Firm own standards"` | 문법이 안 맞는다. | `"Firm personal standards"` | B |
| `characters/en.ts` → `무오.chips[1]` | `"Unshaken feeling"` | "흔들리지 않는 정서" 직역. | `"Emotional steadiness"` | C |
| `characters/en.ts` → `을축.chips[0]` | `"Tenacious survival"` | "끈질긴 생활력" 직역. | `"Scrappy resourcefulness"` | C |
| `characters/en.ts` → `경진.hook` | `"Someone building strength while waiting for the time"` | "때를 기다리며" 직역. | `"Someone building strength while waiting for their moment"` | C |
| `characters/en.ts` → `정묘.shadow` | `"Watching everyone else's mood, your own feelings tend to come last."` | 분사구의 주어(you)와 주절의 주어(your feelings)가 다르다(dangling modifier). 아래 다섯 줄도 같은 유형. | `"Busy watching everyone else's mood, you tend to put your own feelings last."` | C |
| `characters/en.ts` → `무인.shadow` | `"So used to holding others up, sharing your own weight can be hard."` | 위와 같음. | `"So used to holding others up, you can find it hard to share your own weight."` | C |
| `characters/en.ts` → `임오.shadow` | `"Chasing the sparkle, staying long in one place can be hard."` | 위와 같음. | `"Chasing the sparkle, you can find it hard to stay in one place for long."` | C |
| `characters/en.ts` → `갑신.shadow` | `"Strict with yourself, satisfaction can be slow even when you're doing well."` | 위와 같음. | `"Strict with yourself, you can be slow to feel satisfied even when you're doing well."` | C |
| `characters/en.ts` → `기축.shadow` | `"Pouring yourself into preparing, enjoying the present can fall behind."` | 위와 같음. | `"Pouring yourself into preparing, you can let enjoying the present fall behind."` | C |
| `characters/en.ts` → `임술.shadow` | `"Keeping yourself in check, the voice of what you want can grow quiet."` | 위와 같음. | `"Keeping yourself in check, you can let the voice of what you want grow quiet."` | C |
| `terms/en.tsx` → Article 4 | `"Payment is made by card, simple payment or similar methods"` | "간편결제" 직역. 영어권 독자는 "simple payment" 가 무엇인지 모른다. | `"Payment is made by card, mobile wallet or similar methods"` | C |
| `terms/en.tsx` → Article 5 제목·본문 | `"Article 5 (Withdrawal and Refunds)"`, `"Withdrawal and refunds for a simple change of mind after payment are therefore restricted."` | "Withdrawal" 단독은 출금이나 탈퇴로 읽힌다. 청약철회는 "cancellation (right of withdrawal)". | `"Article 5 (Cancellation and Refunds)"`, `"Cancellation and refunds for a change of mind after payment are therefore restricted."` | C |
| `terms/en.tsx` → Article 5 둘째 문단 | `"(the report was not provided, a serious generation error, a duplicate payment and the like)"`, `"Refund requests and related inquiries are received at"` | 나열이 문장·명사로 섞였고, "are received at" 은 "접수합니다" 직역. | `"(for example, the report was not delivered, a serious generation error occurred, or a payment was duplicated)"`, `"Refund requests and related inquiries can be sent to"` | C |
| `refund/en.tsx` → §4 제목 | `"4. Causes Attributable to the Company"` | "귀책사유" 직역. 소비자가 읽는 제목으로는 어렵다. | `"4. When the Company Is at Fault"` | C |
| `refund/en.tsx` → §6 셋째 항목 | `"the refund is received and processed through Paddle.com, the Merchant of Record"` | "접수"를 received 로 옮겨 "환불금을 받는다"로 읽힌다. | `"the refund request is submitted to and processed by Paddle.com, the Merchant of Record"` | A |
| `refund/en.tsx` → §6 둘째 항목 | `"Payments in Korean won (KRW) are cancelled through …"` | 영국식 철자. 나머지는 미국식. | `"Payments in Korean won (KRW) are canceled through …"` | D |
| `privacy/en.tsx` → 제목 1·5 | `"1. Personal Information We Collect"`, `"5. Your Rights"` | 제목은 We/Your, 본문은 "the Company"/"Users" 로 화자가 섞인다. | `"1. Personal Information Collected"`, `"5. User Rights"` | D |
| `privacy/en.tsx` → §4 | `"4. Entrusted Processing"`, `"the Company entrusts the processing of personal information as follows."` | "위탁" 직역. 영어 개인정보 문서의 통용어는 service providers / outsourcing. | `"4. Service Providers (Outsourced Processing)"`, `"the Company outsources the processing of personal information to the following service providers."` | C |
| `style/en.ts` → `counselExamples[0]` | `"Setting the direction and running things directly suits well. If others are involved, settling who decides what, and which roles belong to whom, comes first."` | "suits well" 은 목적어가 없어 비문. 모델이 이 문장을 그대로 흉내 낸다. | `"Setting the direction and running things directly is a good fit. If others are involved, the first step is settling who decides what and who owns which role."` | B |
| `style/en.ts` → `matchHedging` | `["tends to", "works in the direction of", "may become more and more important"]` | 뒤 두 개는 "~하는 방향으로 작용", "점점 더 중요해질 수" 직역. 모델에 번역투를 가르친다. | `["tends to", "tends to push toward", "may come to matter more over time"]` | C |
| `style/en.ts` → `flowHedging` | `["a period when it is easy to", "may stand out"]` | "~하기 쉬운 시기" 직역. | `["a stretch when it's easy to", "is likely to stand out"]` | C |
| `style/en.ts` → `plainExamples[1]` | `"being the type that pushes through"` | "밀고 나가는 타입이라" 직역. | `"because the instinct is to push through"` | C |
| `saju/_lib/sections/examples.ts` → `decisions.en.unsure` | `"… Saying it out loud is what sorts the head."` | "sorts the head" 는 관용 표현이 아니다. | `"… Saying it out loud is what clears the head."` | C |
| `matches/_lib/sections/examples.ts` → `bond.en.toMe` | `"… after meeting, the head is clearer but a little worn down too."` | 같은 문장 앞에서 "I" 를 쓰다가 "the head" 로 바뀐다. | `"… after we meet, my head is clearer but I'm a little worn down too."` | C |
| `matches/_lib/sections/examples.ts` → `bond.en.toYou` | `"The tension held upright everywhere else gets set down only here."` | "팽팽하게 서 있던 힘" 직역. | `"The guard kept up everywhere else comes down only here."` | C |
| `flows/_lib/v2/prompts.ts` → `EN_EXAMPLES[2].fields.caution` | `"Adding new goals in a hurry just because the change is small can leave only the existing schedule more tangled."` | 오역. "기존 일정만 복잡해진다"의 "만"을 "only the existing schedule" 로 옮겼다. | `"Adding new goals in a hurry just because little is changing can simply make the existing schedule more tangled."` | A |
| `flows/_lib/v2/prompts.ts` → `EN_EXAMPLES[0].fields.headline` | `"Ideas come out faster this year, but what gets finished has to be chosen"` | 수동태 직역. | `"Ideas come out faster this year, but it takes choosing what to finish"` | C |
| `flows/_lib/v2/prompts.ts` → `EN_EXAMPLES[1].fields.opportunity` | `"Activities that explain what has already been prepared and put it up for evaluation gain momentum. Organizing finished work into a proposal is the favorable route to more opportunity."` | "~하는 활동에 힘이 실립니다", "유리합니다" 직역. | `"Explaining work that is already prepared and putting it up for review gains momentum. Packaging finished work into a proposal is the best route to more opportunity."` | C |
| `flows/_lib/v2/prompts.ts` → `EN_EXAMPLES[2].fields.opportunity` | `"Weight falls on raising the accuracy and repeatability of familiar work rather than seeking a new role. …"` | "무게가 실립니다" 직역. | `"The emphasis is on making familiar work more accurate and repeatable rather than on seeking a new role. …"` | C |
| `flows/_lib/v2/prompts.ts` → `EN_EXAMPLES[2].fields.action` | `"Remove one spot in the repeated work where something is being done twice."` | 직역이라 한 번에 안 읽힌다. | `"Find one step in a recurring task that gets done twice, and cut it."` | C |
| `flows/_lib/sections/examples.ts` → `rising.en.lead` | `"The strength to stop postponing decisions rises alongside the strength to put things out into the open."` | "힘이 함께 올라와요" 직역. | `"Two things get stronger together: the resolve to stop putting off decisions, and the push to get things out in the open."` | C |
| `flows/_lib/sections/examples.ts` → `rising.en.items[2].body` | `"… Finishing the graspable ones one at a time suits the current better than any grand resolution."` | "손에 잡히는 것" 직역, "the current"(흐름) 남용. | `"… Finishing the manageable ones one at a time suits the year better than any grand resolution."` | C |
| `flows/_lib/sections/examples.ts` → `work.en.body` 마지막 문장 | `"When torn over what to pick, measuring by what will remain once it is finished keeps the wobble small."` | "덜 흔들려요" 직역. | `"When torn over what to pick, asking what will be left once it is finished makes the choice steadier."` | C |
| `flows/_lib/sections/examples.ts` → `relating.en.body` 둘째 문장 | `"The weight falls on existing relationships drawing one layer closer rather than on the circle growing."` | "한 겹 더 가까워지는" 직역. | `"The emphasis is on existing relationships growing a step closer rather than on the circle getting bigger."` | C |
| `flows/_lib/sections/examples.ts` → `months.en` 본문 5번째 | `"What was started becomes familiar in the hands and progress visibly quickens. With several things pulled at once, care is needed not to drop the one that matters."` | "손에 익다", "끌고 가다" 직역. | `"Work already under way starts to feel familiar, and progress visibly speeds up. With several things in motion at once, it takes care not to drop the one that matters."` | C |
| `flows/_lib/sections/examples.ts` → `months.en` 본문 7번째 | `"Handing something long held alone to the person beside happens more often. Asking comes easier than usual, and only after sharing does the breathing ease."` | "옆 사람", "숨통이 트인다" 직역. | `"Handing off something long carried alone happens more often. Asking comes easier than usual, and the relief only shows up once the load is shared."` | C |
| `flows/_lib/sections/examples.ts` → `months.en` 본문 8번째 | `"The wish to pause and look back over everything spread out so busily rises. Separating what fit from what spun in place helps the next current."` | "벌여온 일", "헛돌다", "다음 흐름" 직역. | `"The urge grows to pause and look back over everything that got started in such a rush. Sorting what worked from what went nowhere sets up the next phase."` | C |
| `flows/_lib/sections/examples.ts` → `months.en` 본문 10번째 | `"Among everything spread out, sorting what to keep carrying from what to wrap up becomes frequent. The search is for what to trim among what is held, and the hands feel lighter once it is done."` | "장면이 잦아져요", "손이 가벼워지다" 직역. | `"More and more often, the task is sorting what to keep from what to wrap up. The focus is on trimming what is already in hand, and the load feels lighter once that is done."` | C |

참고: flows 예시의 고친 문장은 현재 규칙(숫자 없음, 2인칭 없음)을 지킨 채로 썼다. 아래 "취향" 1번(you 허용)을 받아들이면 더 자연스럽게 다시 쓸 수 있다.

## 취향·판단이 갈리는 것

| 위치(file → key path or line) | 지금 문장 | 문제(한국어 설명) | 고친 문장 | 등급(A~E) |
|---|---|---|---|---|
| `style/en.ts` → `address`, `flowRegister`, `counselRegister` | `'"you", "dear reader" 같은 2인칭 호칭으로 부르지 않는다. …'`, `"… 2인칭 없이"`, `"2인칭(you)은 조언을 건넬 때만 최소로 쓴다."` | 영어 리포트가 남 얘기처럼 읽히는 가장 큰 원인. 샘플 `report.overview` 의 "That makes the person dependable", `report.strengths` 의 "People around this kind of temperament learn they can lean on it" 가 그 결과다(같은 섹션에서 "work you can actually see or use" 로 규칙이 새기도 한다). "you" 를 쓴 `consult.first` 가 가장 자연스럽다. | en 만 "you 로 직접 말한다. 'dear reader', 이름 반복은 쓰지 않는다"로 바꾸고 예시도 you 로 다시 쓰기. | C (취향이지만 강하게 권함) |
| `common/en.ts` → `terms.flow`; `flow/en.ts` → `meta.title`, `yearTag.past` | `"The Year Ahead"`, `"The year ahead"`, `"Past year"` | 지난 해도 고를 수 있는데 상품명이 "다가올 한 해"다. 2023년을 열어도 "The year ahead" 로 뜬다. | 상품명을 `"Your Year"` 또는 `"Year Reading"` 으로. | A (이름 결정 사항) |
| `common/en.ts` → `terms.consult`; `consult/en.ts` → `board.calling`, `room.typing`; `loading/en.ts` → `presets.consult.title` | `"Consultation"`, `"Calling your counselor…"`, `"Your counselor is writing"`, `"The counselor is reading your chart"` | 영어권에서 counselor 는 자격 있는 심리상담사를 떠올리게 한다. AI 서비스에는 부담스러운 말이다. | `"Ask your chart"` / `"your reader"` 계열(예: `"Your reader is writing"`). | E (취향) |
| 전 네임스페이스 → `common.tickets` 등 | `"ticket"`, `"1 ticket"`, `"Buy tickets"` | 일관성은 완벽하다. 다만 영어권 디지털 상품은 "credits" 가 더 흔하고, ticket 은 행사 입장권으로 먼저 읽힌다. | 유지해도 무방. 바꾼다면 `"credit(s)"`. | E (취향) |
| `common/en.ts` → `terms.stem`, `terms.branch`; `map/en.ts` → `roles.features`; `report/en.ts` → `chart.dayMasterCell` | `갑: "甲"` … `해: "亥"`, `{ yukhap: "六合", chung: "沖" }`, `"Day Master · 我"` | 영어권 사용자 대부분은 한자를 못 읽는다. 영어 BaZi 자료는 병음(Jia, Zi)이나 "Yang Wood", "Rat" 로 쓴다. 지도 배지 六合/沖 은 뜻을 알 길이 없다. | 간지는 `"Jia 甲"` 식 병기, 지도 배지는 `"Harmony"` / `"Clash"`. | A (표기 결정 사항) |
| `funnel/en.ts` → `birth.solar`; `common/en.ts` → `terms.calendar.solar` | `"Solar"` | 영어권 사용자는 자기 생일이 "solar" 달력이라는 인식이 없다. | `"Solar (Gregorian)"` | E (취향) |
| `funnel/en.ts` → `gender.sub`, `gender.male`, `gender.female` | `"Used for the yin-yang reading."`, `"Male"`, `"Female"` | 서구권에서는 성별을 둘 중 하나로 묻는 이유를 설명하지 않으면 거부감이 생긴다. | `"Traditional saju uses this to set the direction of your luck cycles."` 처럼 이유를 밝히기. | E |
| `map/en.ts` → `add.units`; `match/en.ts` → `form.unit` | `{ year: "Y", month: "M", day: "D" }`, `{ …, hour: "h", minute: "m" }` | 숫자 칸 뒤에 단위를 붙이는 것은 한국식(년·월·일). "1990 Y 4 M 5 D" 는 영어 폼에서 보지 못하는 꼴이다. | 접미사를 비우고 placeholder `YYYY` / `MM` / `DD` 로. | B (구현 변경 필요) |
| `checkout/en.ts` → `methods.*`, `summary.secure` | `"Charged in KRW"`, `"Korean-issued cards"`, `"Pay quickly in KakaoTalk"`, `"Secured by PortOne · NHN KCP"` | 약관은 달러·엔 결제를 Paddle 이 처리한다고 하는데, 코드상 결제 화면에는 Paddle 문구가 없다. 영어 사용자가 이 화면을 본다면 한국 내수 결제만 보인다. | Paddle 연동 뒤 en 에는 이 블록이 안 보이게 하거나 en 전용 문구를 추가. | E |
| `terms/en.tsx` → Article 4·5; `refund/en.tsx` → §1 | `"A report is provided in full (unlocked) immediately upon completion of payment"` vs `"A refund is available within 7 days of the payment date, as long as unused tickets from that payment remain."` | 번역 문제가 아니라 원문 구조 문제. 약관은 "결제 즉시 리포트 제공"이라 하고 이용권(tickets)을 한 번도 언급하지 않는데, 환불정책·결제 화면은 이용권 단위로 말한다. Paddle 심사자가 두 문서를 나란히 읽으면 어긋나 보인다. 상담·궁합·한 해 상품도 약관에 없다. | 약관 제4·5조에 "이용권을 사고, 이용권을 쓰면 콘텐츠가 즉시 제공된다"는 문장 추가(ko 원문부터). 법률 자문은 아님. | E |
| `terms/en.tsx` → 제목 형식, Article 8 | `"Article 1 (Purpose)"`, `"disputes relating to use of the Service follow the procedures set out in applicable law"` | 한국 법령식 조문 형식과 모호한 분쟁 조항. 번역본임을 밝혔으니 문제는 아니지만, 영어 약관은 보통 "1. Purpose" 꼴이고 관할 법원을 적는다. | 유지 가능. | E (취향) |
| `privacy/en.tsx` → 서문, §4 | `"complies with the Republic of Korea's Personal Information Protection Act and other applicable laws"`, `"DeepSeek (China)"` | 영어 사용자(EU·영국·미국)가 기대하는 GDPR/CCPA 언급, 국외 이전 근거가 없다. 번역 품질이 아니라 시장 대응 범위의 결정 사항. | 영어권 판매를 열기 전에 전문가 확인 권장. 법률 자문은 아님. | E |
| `terms/en.tsx`, `privacy/en.tsx`, `refund/en.tsx` | `"Act on the Consumer Protection in Electronic Commerce"` | 법제처 공식 영문명은 끝에 ", Etc." 가 붙는 것으로 알고 있다. 확인 후 맞출 것. | `"Act on the Consumer Protection in Electronic Commerce, Etc."` | D (확인 필요) |
| `map/en.ts` → `roles.labels.fill`; `match/en.ts` → `hero.kind.생아`; `relations/en.ts` → `kinds.생아.hint` | `"Someone who fills you up"`, `"A pair that fills you up"`, `"An energy that fills you up."` | "fill you up" 은 음식으로 배를 채운다는 뜻이 먼저다. 지도 별명이 Battery 이므로 recharge 가 어울린다. | `"Someone who recharges you"`, `"A pair that recharges you"`, `"An energy that recharges you."` | C (취향) |
| `characters/en.ts` → `families.임.name` vs 임 계열 `sceneName` | `"Ocean"` vs `"Sea around the Rock"`, `"Glittering Sea"`, `"Sea at Dawn"` … | 한국어는 둘 다 "바다"인데 영어는 가족명 Ocean, 장면명 Sea 로 갈린다. | 가족명을 `"Sea"` 로. | D (취향) |
| `relations/en.ts` → `types.crush.label` | `"Crush"` | 썸은 쌍방인데 crush 는 한쪽의 짝사랑이다. 다만 섹션 제목들은 crush 로 읽어도 어색하지 않다. | `"Talking stage"` 또는 유지. | A (취향) |
| `landing/en.ts` → `hero.badge`, `footer.tagline` | `"Saju, in a language that explains you"` | 뜻은 통하지만 "explains you" 가 살짝 어색하다. 원문은 "나를 이해하는 언어". | `"Saju, as a language for understanding yourself"` | C (취향) |
| `flow/en.ts` → `concern.relationships`, `concern.overall`, `v2.sections.relationships` | `"People"`, `"Everything"`, `"People"` | 대인관계/전체의 축약. 통하지만 "Everything" 은 가볍다. | `"Relationships"`, `"Overall"` | C (취향) |
| `match/en.ts` → `relation.swap` | `` `${name} is the ${role} · swap ↔` `` | 역할값이 "Parent", "Boss" 처럼 대문자라 문장 중간에 대문자가 선다("Alex is the Parent"). | 역할 표시명을 소문자로 두거나 `` `${name}: ${role} · swap ↔` `` | B (경미) |
| `saju/_lib/sections/examples.ts` → `wealth.en.summary` | `"For investing, a slow and steady contribution plan fits the natural temperament far better than short-term trading."` | 모델이 흉내 낼 예시가 투자 방식을 권한다. 약관은 금융 조언이 아니라고 하고 v2 프롬프트는 투자 권유를 금지한다(ko 원문도 같다). | 저축·지출 습관 예시로 교체. | E |
| `docs/…/2026-10-24-llm-locale-samples.md` → en `flow.v2`, `report.overview`, `consult.first` | `"Wealth activity is present but heavily shaken"`, `"Some binding is present, so depth grows more than speed."`, `"the useful Metal direction"`, `"Your chart is very self-strong"` | 내부 라벨(재성·흔들림·합·용신·신강)이 영어로 새어 나와 뜻 모를 말이 됐다. 프롬프트의 "내부 라벨을 본문에 옮기지 않는다" 규칙이 영어에서는 덜 지켜진다. 문장 자체는 자연스럽다. | en 예시에 이 재료들을 생활어로 푼 문장을 한두 개 넣기(예: "money matters are active but unsettled"). | A |
| `saju/_lib/prompt/style/index.ts` → `termsOf` (22–43행), `lib/consultations/terms.ts` → `countTerms` | en 용어 `"Friend"`, `"Wealth"`, `"Power"`, `"Output"`, `"Resource"`, `"Strong"`, `"Weak"` | 문구 문제는 아니고 부작용. 대소문자를 가리는 `includes` 라 문장 첫 단어가 "Strong…", "Wealth…" 면 사주 용어로 센다. 오행 이름을 뺀 것과 같은 이유가 여기에도 해당한다. | en 은 "Friend star", "Wealth star" 처럼 구로 세거나 집계에서 제외. | B (참고) |

## 용어 일관성

| 한국어 | 지금 영어 표기(위치) | 권장 단일 표기 |
|---|---|---|
| 사주 (장르·브랜드) | "Four Pillars" (`common.terms.saju`), "Four Pillars (Saju)" (`common.siteDescription`, 약관), "Saju" (`menu.mySaju`, `reveal.title`), "saju" 소문자 (`flow.confirm.ipchunStrong`) | 브랜드·장르는 "Saju"(대문자), 첫 등장에만 "Four Pillars (Saju)" |
| 사주 (한 사람의 명식) / 원국 | "chart" (funnel, flow, match), "birth chart" (`common.terms.chart`, `report.chart.title`), "natal chart" (`style/en.ts` extraTerms) | "chart", 풀어 쓸 때 "birth chart" |
| 프로필 / 저장된 사람 | "profile" (home, picker), "chart" (`home.identity.pickAria`, `flow.confirm.addSaju`), "saved people" (match, api) | 저장 단위는 "profile", 명식은 "chart". "saved people" 은 폐기 |
| 일간 | "Day Master" (전 구간 일치) | Day Master |
| 일주·시주 등 | "Day Pillar"/"Hour Pillar" (common, funnel, report), "day pillar" (`map.list.sameDayPillar`), "hour pillar" (`match.form.countryHint`) | 대문자 "Day Pillar", "Hour Pillar" |
| 십성 / 개별 이름 | "Ten Gods", "Friend", "Rob Wealth", "Eating God", "Hurting Officer", "Seven Killings" … (`common.terms.tenGod`) | 유지 — 영어권 BaZi 표준 표기 |
| 관성(그룹) | "Power" (`common.terms.tenGodGroup`) | 유지 가능. "Influence" 도 널리 쓰인다 |
| 오행 | "Five Elements", Wood/Fire/Earth/Metal/Water | 유지 |
| 천간·지지 (글자) | "Heavenly Stems"/"Earthly Branches" + 글자는 한자 그대로 (`common.terms.stem`, `branch`) | 이름은 유지, 글자는 "Jia 甲" 식 병기 |
| 대운 | "ten-year luck" (`common.terms.daeun`), "Ten-year luck · 10-year cycles" (`report.chart.daeun`), "cycle" (`loading.tips[3]`) | "Luck Pillars"(통용어) 또는 "10-year luck cycle" 하나로 |
| 세운 / 월운 | "yearly luck", "monthly luck" (`common.terms`) | "annual luck", "monthly luck" |
| 용신 / 희신 | "Useful God", "Favorable God" (`common.terms`, `saju.yongsinTag`) | 유지(표준). 화면 어디에도 풀이가 없으니 한 줄 설명 추가 권장 |
| 육합 / 삼합 / 충 | "Six Harmony", "Three Harmony", "Clash" (`common`, `saju`), "六合"/"沖" (`map.roles.features`) | "Six Harmonies", "Three Harmonies", "Clash" |
| 신강 / 신약 | "Strong"/"Weak" (`saju.strength`), "a strong or weak Day Master" (`style/en.ts`) | 유지 |
| 입춘 | "Start of Spring (Lichun)" (`common.terms.ipchun`, flow) | 유지 |
| 이용권 | "ticket(s)" (전 구간 일치) | 유지 |
| 리포트 / 해석 | "report" (report, flow.situation.submit "Create the report", flow.start.outcome409), "reading" (match 전체, flow.result.errorV2) | 성향 리포트만 "report", 궁합·한 해·일반 해석은 "reading" |
| 한 해의 흐름 | "The Year Ahead" (`common.terms.flow`), "The year ahead" (flow, home, landing), "year ahead" (`support.option.flow`) | 이름 하나로(취향 2번 참고), 대소문자 통일 |
| 관계 지도 | "Relationship Map" (`common.terms.map`), "Relationship map" (home, map, support) | 문장형 "Relationship map" |
| 로그인 | "Log in" (common, menu, landing, report, api), "Sign in" (login, flow.start) | "Log in" / "Log out" |
| 열기(유료) | "Unlock" (`report.locked.unlock`), "Open" (`flow.pay.open`, `report.unlockFailed`) | "Unlock" |
| 대표 | "CEO" (`landing.footer.company.ceo`), "Representative" (`business/en.tsx`) | "Representative" |
| 통신판매업 신고 | "Mail-order business" (landing), "Mail-order business report number" (business) | "Mail-order sales registration (number)" |

## 문제없던 곳

- `api` — 오류 문구 톤 일정, 문제없음(`counterpartLimit` 한 건만 위 표).
- `common` — 용어표 표준적, 복수형·날짜 헬퍼 정상(`Six Harmony` 한 건만 위 표).
- `country` — 문제없음.
- `picker` — 문제없음.
- `menu` — 문제없음.
- `reveal` — 문제없음(소유격 처리 정상).
- `legal` (사전) — 번역본 안내문 포함 문제없음.
- `saju` — `elementProfile` 문장 자연스러움("leans Wood and runs short on Metal"), 육합·삼합 표기만 위 표.
- `relations` — 섹션 제목 50개 자연스러움. `types.work` 한 건만 위 표.
- `map` — 다리 문장 25개·별명 단락 15개 모두 영어로 새로 쓴 글처럼 읽힘. 두 건만 위 표.
- `report` — 제목·축 라벨 자연스러움. 네 건만 위 표.
- `business/en.tsx` — 표 라벨 명료(신고번호 표기만 위 표).
- `saju/_lib/sections/examples.ts` (en) — 모델이 본받을 만한 자연스러운 영어. 한 문장만 위 표.
- `matches/_lib/sections/examples.ts` (en) — 자연스러움. 두 문장만 위 표.
- `consultations/prompt.ts` — 영어 본문은 `style/en.ts` 에서 오며 자체 영어 문자열 없음.
