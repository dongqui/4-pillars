# 언어별 샘플 생성 평가 — 2026-10-23

- 모델: ko=deepseek-v4-pro, ja=deepseek-v4-pro, en=deepseek-v4-pro, zh=deepseek-v4-pro (상담 deepseek-v4-pro)
- 테스트 사주: 1993-04-17 14:30 여성(서울) · 궁합 상대 1990-10-25 15:20 남성 · 흐름 2027 · 상담 발화 "사업해도 되나요" 류
- 총 소요 79.5s (언어 병렬) · 추정 비용 $0.0420

> 볼 것: ① 그 언어로 처음 쓴 글처럼 읽히는가(번역투·한국 비유) ② 사주 용어·숫자·호칭이 없는가 ③ 제목이 칩에 들어갈 길이인가 ④ 흐름 v2 지연이 예산 안인가

## 요약

| 언어 | 항목 | 스키마 | 글자 체계 | 가장 긴 제목(상한) | 가장 긴 헤드라인(상한) | 가장 긴 본문 | 지연 | 토큰 | 비고 |
|---|---|---|---|---|---|---|---|---|---|
| ko | report.overview | 통과 | ok | 15/20 (0.75) | 43 | 188 | 9.7s | in 2547 (cache 2432) · out 699 |  |
| ko | report.strengths | 통과 | ok | 27/20 (1.35) | - | 83 | 3.9s | in 1636 (cache 1536) · out 296 |  |
| ko | report.decisions | 통과 | ok | - | - | 217 | 8.4s | in 2181 (cache 2176) · out 595 |  |
| ko | match.verdict | 통과 | ok | - | 37 | 190 | 3.7s | in 2859 (cache 2816) · out 210 |  |
| ko | flow.v2 | 통과 | ok | 22/30 (0.73) | 43/55 | 278 | 45.3s | in 14330 (cache 14208) · out 4551 |  |
| ko | consult.first | 통과 | ok | 12/20 (0.60) | - | 159 | 5.6s | in 4717 (cache 0) · out 431 |  |
| ja | report.overview | 통과 | ok | 12/20 (0.60) | 38 | 168 | 9.2s | in 2729 (cache 2688) · out 574 |  |
| ja | report.strengths | 통과 | ok | 20/20 (1.00) | - | 64 | 3.7s | in 1837 (cache 1792) · out 225 |  |
| ja | report.decisions | 통과 | ok | - | - | 133 | 6.3s | in 2343 (cache 2304) · out 378 |  |
| ja | match.verdict | 통과 | ok | - | 33 | 194 | 4.1s | in 3122 (cache 3072) · out 212 |  |
| ja | flow.v2 | 통과 | ok | 14/30 (0.47) | 32/55 | 219 | 49.7s | in 14433 (cache 14336) · out 4494 |  |
| ja | consult.first | 통과 | 5곳 — title: 한글이 섞였다 | 8/20 (0.40) | - | 149 | 6.5s | in 4860 (cache 0) · out 503 |  |
| en | report.overview | 통과 | ok | 31/44 (0.70) | 89 | 436 | 7.3s | in 2734 (cache 2688) · out 475 |  |
| en | report.strengths | 통과 | ok | 66/44 (1.50) | - | 196 | 4.0s | in 1886 (cache 1792) · out 258 |  |
| en | report.decisions | 통과 | ok | - | - | 273 | 4.2s | in 2362 (cache 2304) · out 251 |  |
| en | match.verdict | 통과 | ok | - | 70 | 555 | 2.7s | in 3117 (cache 3072) · out 168 |  |
| en | flow.v2 | 통과 | ok | 52/66 (0.79) | 131/138 | 497 | 39.4s | in 14345 (cache 14336) · out 3660 |  |
| en | consult.first | 통과 | ok | 34/44 (0.77) | - | 450 | 5.8s | in 4866 (cache 0) · out 365 |  |
| zh | report.overview | 통과 | ok | 7/14 (0.50) | 21 | 116 | 7.3s | in 2634 (cache 2560) · out 467 |  |
| zh | report.strengths | 통과 | ok | 11/14 (0.79) | - | 52 | 2.9s | in 1798 (cache 1792) · out 185 |  |
| zh | report.decisions | 통과 | ok | - | - | 81 | 4.3s | in 2262 (cache 2176) · out 244 |  |
| zh | match.verdict | 통과 | ok | - | 21 | 150 | 2.8s | in 3046 (cache 2944) · out 146 |  |
| zh | flow.v2 | 통과 | ok | 10/21 (0.48) | 23/39 | 143 | 31.3s | in 14314 (cache 14208) · out 2948 |  |
| zh | consult.first | 통과 | ok | 6/14 (0.43) | - | 140 | 5.8s | in 4814 (cache 0) · out 399 |  |

## ko

### report.overview

- 스키마: 통과 · 글자 체계: ok · 9.7s · in 2547 (cache 2432) · out 699

```json
{
  "headline": "겉으로는 묵직하고 무던해 보이지만, 한번 정한 기준은 좀처럼 굽히지 않는 사람",
  "summary": "타고난 기질이 단단해서 쉽게 흔들리지 않는 편이에요. 혼자서도 중심을 잡는 힘이 강해서, 남에게 기대기보다 스스로 결론을 내리는 쪽이에요. 다만 그 힘이 너무 세다 보니 무언가를 내려놓거나 남에게 맡기는 일은 살짝 버거워할 수 있어요. 자기 기준을 지키는 데 강한 사람이지만, 그 무게를 나눠 내는 일은 조금 느리게 배워가는 타입이에요.",
  "traits": [
    {
      "title": "중심이 잡힌 사람",
      "body": "주변 분위기에 휩쓸리기보다 자기 쪽으로 무게 중심을 잡는 편이에요. 남이 뭐라 해도 우선 내 느낌과 판단을 먼저 확인하고 나서 움직여요.",
      "basis": "일간 무토가 진·미의 비견과 겁재에 단단히 둘러싸여 있어서 그래요."
    },
    {
      "title": "혼자 세우는 결론",
      "body": "조언을 듣긴 하지만 마지막 결정은 결국 스스로 내려요. 남이 풀어주길 기다리기보다 자기 안에서 답을 찾는 쪽이라 혼자 시간을 보낼 때 오히려 안정돼요.",
      "basis": "날 돕는 동료의 기운이 원국에 가득해 혼자서도 판단을 세우는 힘이 커서 그래요."
    },
    {
      "title": "미룰 줄 아는 것도 필요해요",
      "body": "하고 싶은 것과 해야 할 것을 분명히 나누지만, 일단 마음에 품으면 내려놓기가 어려운 편이에요. 끝까지 붙드는 힘은 분명한데, 가끔은 흘려보내도 괜찮다는 걸 떠올리면 한결 편해요.",
      "basis": "비겁의 힘이 지나치게 커서 배출하고 식히는 금의 기운이 부족한 편이라 그래요."
    },
    {
      "title": "표정보다 무게로 말하는 편",
      "body": "말수가 많기보다는 꾸준히 버티고 지켜내는 방식으로 신뢰를 주는 타입이에요. 화려하게 드러내지 않아도 옆에 있으면 묵직하게 믿음이 가는 사람이에요.",
      "basis": "일간이 토의 성질을 띠고 있어 드러내기보다 받쳐 주는 쪽으로 기운이 모여서 그래요."
    }
  ]
}
```

### report.strengths

- 스키마: 통과 · 글자 체계: ok · 3.9s · in 1636 (cache 1536) · out 296

```json
[
  {
    "title": "타고난 기질이 단단해서 쉽게 흔들리지 않아요",
    "body": "무슨 일이 생겨도 중심을 잡고 버티는 힘이 강한 편이에요. 주변 분위기에 휩쓸리기보다는 자기 페이스를 지켜 가는 쪽이에요."
  },
  {
    "title": "한번 시작한 일은 끝까지 밀고 나가는 힘이 있어요",
    "body": "밀어붙이는 에너지가 넉넉해서 맡은 일을 중간에 던지지 않아요. 꾸준히 쌓아 올리는 스타일이라 시간이 지날수록 믿음직스러워 보여요."
  },
  {
    "title": "주변 사람과 어울리며 함께 커 가는 편이에요",
    "body": "같이하는 사람들과의 교감에서 힘을 얻는 쪽이라 모임이나 팀에서 자연스럽게 중심 역할을 맡기 쉬워요. 혼자 끙끙대기보다 함께 도와가며 일을 풀어 가요."
  }
]
```

### report.decisions

- 스키마: 통과 · 글자 체계: ok · 8.4s · in 2181 (cache 2176) · out 595

```json
{
  "deciding": "결정을 내릴 때는 외부 정보를 오래 모으기보다 자기 안의 기준을 먼저 세워두고 그것에 맞는지를 재는 편이에요. 한번 마음이 기울면 선택을 질질 끌기보다는 그 자리에서 방향을 정해 버리는 쪽이라, 남들이 보기엔 결정이 빠르게 느껴질 수 있어요. 다만 그 기준은 말로 다 설명되지 않는 자기만의 감각에 가까워서, 남에게 왜 그렇게 정했는지 풀어 말하기보다는 이미 정한 대로 움직이는 쪽이에요.",
  "venturing": "새로운 일에는 잃어도 괜찮은 만큼만 선을 그어 놓고 들어가기보다, 일단 자기 페이스를 지킬 수 있는 범위 안에서 시작하는 편이에요. 처음부터 전부를 걸기보다 몸으로 직접 부딪혀 보고, 그 결과가 쌓인 뒤에야 거는 몫을 키워 나가려는 쪽이에요. 실패해도 무너지지 않을 수준으로 애초에 몫을 나눠 두는 것보다는, 한 번 밀기 시작하면 자기 힘으로 끝까지 끌고 가려는 태도가 강해요.",
  "unsure": "확신이 없을 때는 혼자 생각을 오래 곱씹기보다 실제로 손을 대 보면서 답을 찾으려는 편이에요. 남에게 의견을 구하러 다니기보다는 우선 자기 방식대로 한 번 부딪혀 보고, 그 반응을 보면서 확신을 채워 나가요. 주변에서 이렇게 해보라는 구체적인 말보다 자기 몸이 직접 겪은 결과가 쌓였을 때 결정이 빨라지는 쪽이에요.",
  "afterDeciding": "이미 결정한 뒤에는 주변에서 다른 말이 나와도 쉽게 방향을 돌리지 않고, 정한 방식 그대로 밀고 가는 힘이 강해요. 오히려 의견이 갈리는 상황에서도 자기 쪽을 지키는 태도가 분명해서, 설득당하기보다 상대를 기다리게 만드는 편이에요. 다만 너무 오래 밀고 가다 보면 원점에서 다시 보자는 말을 듣기 어려워질 수 있어요."
}
```

### match.verdict

- 스키마: 통과 · 글자 체계: ok · 3.7s · in 2859 (cache 2816) · out 210

```json
{
  "headline": "밀고 당기는 힘이 정반대, 그래서 서로를 또렷하게 마주하는 두 사람",
  "summary": "타고난 기질이 단단하고 밀어붙이는 힘이 강한 쪽과, 주변의 기대와 눈치를 많이 담아내는 쪽이 만나면 말하지 않아도 서로의 역할이 갈려요. 한쪽이 앞에서 끌고 나가면 다른 쪽이 그 흐름을 살피며 정돈하는 식이 자연스러워요. 표현의 속도가 달라서 답답한 순간이 생기기도 하지만, 그 차이가 오히려 서로가 놓치기 쉬운 부분을 채워 주는 편이에요."
}
```

### flow.v2

- 스키마: 통과 · 글자 체계: ok · 45.3s · in 14330 (cache 14208) · out 4551

```json
{
  "overview": {
    "headline": "주변의 힘을 빌려 익숙한 일을 넓히되, 흔들리는 시기를 나누어 대비해야 합니다",
    "body": "이 해는 혼자 끌어가기보다 주변의 조력과 익숙한 방식을 활용할 때 힘이 실리는 흐름입니다. 맡은 일을 정리해 드러내고 사람들과 협업하는 활동이 수월해지는 반면, 한 번에 여러 가지를 벌리면 마무리 단계에서 부담이 커지기 쉽습니다. 특히 중반 이후로 큰 흔들림이 겹치는 달이 이어지므로, 일이 잘 풀릴 때를 기준으로 무리하게 약속을 늘리기보다 우선순위를 먼저 좁히는 쪽이 안전합니다. 힘을 모으기에 좋은 방향은 이미 해본 일의 완성도를 높이고, 새로 시작할 일은 하나씩 순서를 정해 나가는 것입니다.",
    "basisRefs": [
      "annual.stemGroup",
      "annual.branchGroup",
      "annual.support",
      "annual.friction",
      "cycle.daeunPhase",
      "change.pivotMonths"
    ]
  },
  "career": {
    "headline": "맡은 일을 정리해 보여주고 협업으로 넓히기에 유리한 해입니다",
    "opportunity": "이미 진행해온 작업을 설명하고 평가받는 일에 힘이 실립니다. 완성한 결과물을 정리해 제안하거나, 주변과 협업해 일의 범위를 넓히는 과정이 수월합니다.",
    "caution": "한편으로는 일이 묶이거나 눌리는 달이 있어, 맡은 책임이나 납기를 앞서 과도하게 잡으면 성과를 유지하는 데 부담이 생깁니다. 여러 일을 동시에 벌릴 때보다 진행 중인 일의 우선순위를 정리하는 쪽이 더 중요합니다.",
    "action": "새 업무를 맡기 전에, 이번에 완성할 결과물과 내가 맡을 범위를 먼저 명확히 적어두세요.",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "주변 협업과 결과물을 드러내는 활동이 힘을 받는 달입니다."
      },
      {
        "monthIndex": 9,
        "note": "성과가 드러날 수 있지만 흔들림이 커 범위 조절이 중요합니다."
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "month.07.groups",
      "month.07.support",
      "month.08.groups",
      "month.04.support"
    ]
  },
  "money": {
    "headline": "새 수입보다 기존 수입과 지출의 흐름을 정돈하는 데 무게가 실립니다",
    "opportunity": "수입과 연결되는 기회가 재성 자리에 나타나는 달에는, 기존에 하던 활동을 정리하거나 제안해 수익으로 이어갈 여지가 생깁니다. 다만 이는 큰 금액의 증가라기보다 관리와 정산의 흐름이 수월해지는 쪽입니다.",
    "caution": "흔들림이 큰 달에는 지출 항목이나 정산 시점을 제때 확인하지 않으면 비용이 겹치고 여유가 줄어들기 쉽습니다. 한꺼번에 나가는 수만 보고 판단하지 말고 반복 지출의 종류를 나누어 살펴야 합니다.",
    "action": "고정 지출과 임시 지출을 나누어 정리하고, 남은 금액을 기준으로 쓸 수 있는 여유분을 먼저 정하세요.",
    "monthLinks": [
      {
        "monthIndex": 10,
        "note": "식상과 재성이 이어져 제안을 수익으로 연결할 여지가 생기는 달입니다."
      },
      {
        "monthIndex": 11,
        "note": "재성만 남고 흔들림이 커져 지출과 정산 시점을 확인해야 합니다."
      }
    ],
    "basisRefs": [
      "month.01.groups",
      "month.10.groups",
      "month.11.groups",
      "month.11.interactions",
      "annual.friction"
    ]
  },
  "romance": {
    "headline": "새 만남의 접점을 늘리고 속도를 조절하기에 무난한 해입니다",
    "opportunity": "현재 혼자라면 새로운 만남의 자리에 참여했을 때 자연스럽게 대화를 이어갈 기운이 있습니다. 미리 상대를 정해두기보다 가볍게 교류를 넓히는 쪽이 더 수월합니다.",
    "caution": "흔들림이 큰 달에는 상대의 반응이나 관계의 속도를 섣불리 단정하지 않는 편이 좋습니다. 기대가 앞서면 오히려 거리 조절이 어려워질 수 있으니, 관계가 정해지지 않은 단계에서는 여유를 두어야 합니다.",
    "action": "만남이 생기면 서두르기보다 서로의 이야기를 들으며 자연스럽게 거리를 좁혀보세요.",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "자연스러운 접근과 표현이 수월한 달로 만남의 기회를 넓히기 좋습니다."
      }
    ],
    "basisRefs": [
      "annual.branchGroup",
      "month.07.groups",
      "month.07.support",
      "month.09.interactions"
    ]
  },
  "relationships": {
    "headline": "주변 사람과의 교류로 기운을 얻고 부담을 나누기에 유리합니다",
    "opportunity": "혼자 감당하기 어려운 일을 주변과 나누거나 조언을 구할 때 도움이 되는 흐름입니다. 함께 일하거나 오래 아는 사람과의 협력이 결과를 만드는 데 힘이 됩니다.",
    "caution": "다만 마찰이 겹치는 달에는 부탁이나 의견 차이가 소모로 이어질 수 있습니다. 상대에게 역할을 맡기기보다 서로의 몫을 명확히 나누고 기대를 조절해야 합니다.",
    "action": "협업할 때는 각자 맡을 부분을 먼저 나누고, 기대했던 것과 다른 점은 그 자리에서 확인하세요.",
    "monthLinks": [
      {
        "monthIndex": 3,
        "note": "받쳐주는 기운이 커지며 주변 협력을 이끌기 좋은 달입니다."
      },
      {
        "monthIndex": 9,
        "note": "교류는 활발해도 마찰이 심해 거리 조절이 필요합니다."
      }
    ],
    "basisRefs": [
      "annual.branchGroup",
      "month.03.groups",
      "month.03.support",
      "month.07.groups",
      "month.09.interactions"
    ]
  },
  "months": {
    "lead": "초반에는 잔잔하게 정리하고, 중반부터 받쳐주는 기운으로 힘을 얻으며, 후반으로 갈수록 흔들림이 커져 우선순위를 좁히는 흐름입니다.",
    "items": [
      {
        "monthIndex": 1,
        "headline": "익숙한 것을 정리하고 가볍게 다지기 좋은 달",
        "focusDomain": "overall",
        "body": "잔잔하고 중립적인 흐름이라 큰 변동 없이 기존 일을 정돈하기 좋습니다. 재성과 관성이 함께 나타나 손에 잡히는 일이나 평가와 연결된 부분을 차분히 점검하기에 적합합니다.",
        "action": "새로 시작하기보다 진행 중인 일의 마무리 포인트를 정리해보세요.",
        "basisRefs": [
          "month.01.support",
          "month.01.friction",
          "month.01.groups"
        ]
      },
      {
        "monthIndex": 2,
        "headline": "흔들림이 커지며 일정과 약속을 다시 세우는 달",
        "focusDomain": "career",
        "body": "앞달보다 흔들림이 커지고 여러 마찰이 겹쳐, 동시에 벌인 일이 부담으로 다가올 수 있습니다. 재성과 관성이 이어지므로 성과와 책임이 함께 몰리는 시점입니다.",
        "action": "밀린 일의 우선순위를 다시 정하고 약속한 범위를 점검하세요.",
        "basisRefs": [
          "month.02.support",
          "month.02.friction",
          "month.02.interactions",
          "month.02.vsPrev"
        ]
      },
      {
        "monthIndex": 3,
        "headline": "주변의 힘을 빌리기 좋아지는 달",
        "focusDomain": "relationships",
        "body": "받쳐주는 기운이 커지고 비겁이 나타나, 주변 사람과의 협력이나 조언을 통해 부담을 나누기 좋습니다. 다만 관성과 함께 형의 기운이 있어 부탁과 책임을 명확히 나누어야 합니다.",
        "action": "혼자 맡던 일을 신뢰하는 사람과 나누는 방안을 검토해보세요.",
        "basisRefs": [
          "month.03.support",
          "month.03.groupsChanged",
          "month.03.interactions",
          "month.03.vsPrev"
        ]
      },
      {
        "monthIndex": 4,
        "headline": "숨을 고르며 관성과 인성이 몰리는 달",
        "focusDomain": "career",
        "body": "받쳐줌도 흔들림도 함께 줄어들며 고요해지는 전환점입니다. 관성과 인성 자리라, 맡은 책임을 정리하고 배우거나 준비하는 활동에 집중하기 좋습니다.",
        "action": "조급해하지 말고 쌓아온 것을 문서나 결과물로 정리하세요.",
        "basisRefs": [
          "month.04.support",
          "month.04.friction",
          "month.04.groupsChanged",
          "month.04.vsPrev"
        ]
      },
      {
        "monthIndex": 5,
        "headline": "일에 묶여 진행이 더딘 달",
        "focusDomain": "overall",
        "body": "눌리는 힘이 크고 일이 묶이는 흐름이라, 새 일을 벌이기보다 기존 일을 지키는 데 집중해야 합니다. 인성만 남아 내적인 정리나 준비에 시간을 쓰기 좋은 시점입니다.",
        "action": "진행이 느리다고 억지로 밀어붙이기보다 한 호흡 쉬며 준비를 다져보세요.",
        "basisRefs": [
          "month.05.support",
          "month.05.friction",
          "month.05.groups",
          "month.05.vsPrev"
        ]
      },
      {
        "monthIndex": 6,
        "headline": "눌림 속에서도 주변과 다시 힘을 모으는 달",
        "focusDomain": "relationships",
        "body": "여전히 눌리는 자리지만 받쳐줌과 흔들림이 함께 커지는 전환점입니다. 인성과 비겁이 나타나 혼자 버티기보다 주변과 협력해 부담을 나누는 쪽이 유리합니다.",
        "action": "어려움을 털어놓을 수 있는 가까운 사람에게 조언을 구해보세요.",
        "basisRefs": [
          "month.06.support",
          "month.06.groupsChanged",
          "month.06.vsPrev"
        ]
      },
      {
        "monthIndex": 7,
        "headline": "힘을 크게 받으며 결과물을 드러내는 달",
        "focusDomain": "career",
        "body": "받쳐주는 기운이 크고 비겁과 식상이 함께 나타나, 협업과 표현력이 모두 살아나는 달입니다. 해온 일을 보여주고 주변과 교류하며 결과물을 넓히기에 좋은 시점입니다.",
        "action": "준비해둔 것을 적극적으로 제안하고 의견을 받아보세요.",
        "basisRefs": [
          "month.07.support",
          "month.07.groupsChanged",
          "month.07.vsPrev",
          "month.07.groups"
        ]
      },
      {
        "monthIndex": 8,
        "headline": "힘은 계속 받지만 일이 묶이는 달",
        "focusDomain": "career",
        "body": "여전히 크게 받쳐주는 기운에 비겁과 식상이 이어지지만, 충과 형이 겹쳐 일이 묶일 수 있습니다. 진척이 있다가도 타협해야 할 지점이 생기기 쉽습니다.",
        "action": "진행 중인 합의 사항을 다시 확인하고 서로의 기대를 맞춰보세요.",
        "basisRefs": [
          "month.08.support",
          "month.08.friction",
          "month.08.interactions",
          "month.08.groups"
        ]
      },
      {
        "monthIndex": 9,
        "headline": "활동은 활발하지만 큰 흔들림을 넘어야 하는 달",
        "focusDomain": "overall",
        "body": "힘은 크게 받아 식상과 비겁으로 활동력은 살아있지만, 가장 흔들림이 큰 전환점입니다. 충·형·파가 잇따라 겹쳐 성과와 갈등, 예상 밖의 변수가 동시에 나타날 수 있습니다.",
        "action": "이 달에는 새 일을 늘리기보다 이미 약속한 일의 범위와 책임을 지키는 데 집중하세요.",
        "basisRefs": [
          "month.09.support",
          "month.09.friction",
          "month.09.interactions",
          "month.09.vsPrev"
        ]
      },
      {
        "monthIndex": 10,
        "headline": "숨을 고르며 식상과 재성으로 전환되는 달",
        "focusDomain": "money",
        "body": "받쳐줌과 흔들림이 함께 줄어들며 앞달의 소란이 가라앉는 시점입니다. 식상과 재성이 나타나, 해온 일을 제안하거나 정리해 수익으로 연결할 여지가 생깁니다.",
        "action": "지난 성과를 바탕으로 구체적인 제안이나 정산 계획을 세워보세요.",
        "basisRefs": [
          "month.10.support",
          "month.10.groupsChanged",
          "month.10.interactions",
          "month.10.vsPrev"
        ]
      },
      {
        "monthIndex": 11,
        "headline": "재성만 남고 흔들림이 다시 커지는 달",
        "focusDomain": "money",
        "body": "재성 자리만 남고 흔들림이 크게 커지는 달입니다. 수입이나 지출과 관련한 변수가 겹칠 수 있어, 돈의 흐름을 섣불리 판단하지 말고 항목을 나누어 확인해야 합니다.",
        "action": "이 달의 지출과 정산 시점을 항목별로 적어두고 여유분을 확인하세요.",
        "basisRefs": [
          "month.11.support",
          "month.11.friction",
          "month.11.groupsChanged",
          "month.11.interactions"
        ]
      },
      {
        "monthIndex": 12,
        "headline": "받쳐줌과 흔들림이 함께 커지는 마무리 달",
        "focusDomain": "overall",
        "body": "힘을 다시 받지만 흔들림도 크게 커져 양쪽이 함께 높아지는 달입니다. 재성과 비겁 자리로, 돈과 사람이 얽힌 부분에서 예상 밖의 마찰이 생길 수 있으니 마무리를 신중히 해야 합니다.",
        "action": "연말 정리와 함께 미뤄둔 결정 하나를 다시 점검해보세요.",
        "basisRefs": [
          "month.12.support",
          "month.12.friction",
          "month.12.groupsChanged",
          "month.12.interactions"
        ]
      }
    ]
  },
  "closing": {
    "items": [
      {
        "title": "진행 중인 일의 범위를 명확히 적기",
        "body": "새 일을 맡기 전에 완성할 결과물과 내가 맡을 책임을 먼저 적어두면 흔들리는 달에도 부담을 줄일 수 있습니다.",
        "sourceKeys": [
          "career",
          "months"
        ]
      },
      {
        "title": "지출 항목과 정산 시점을 나누어 정리하기",
        "body": "고정 지출과 임시 지출을 구분해 여유분을 먼저 정해두면 흔들림이 큰 달에 돈의 흐름을 잘 잡을 수 있습니다.",
        "sourceKeys": [
          "money",
          "months"
        ]
      },
      {
        "title": "주변과 협력할 때 몫을 나누어 확인하기",
        "body": "부탁이나 협업에서는 각자 맡을 부분을 명확히 나누고, 기대와 다른 점을 그 자리에서 확인하면 관계의 소모를 줄일 수 있습니다.",
        "sourceKeys": [
          "relationships",
          "overview"
        ]
      }
    ]
  }
}
```

### consult.first

- 스키마: 통과 · 글자 체계: ok · 5.6s · in 4717 (cache 0) · out 431

```json
{
  "title": "사업을 해도 될지 고민",
  "bubbles": [
    "사업 자체는 맞는 방향이에요. 직접 방향을 잡고 오래 몰두하는 힘이 강한 사주라, 남의 지시에 맞추는 조직 생활보다 본인 기준으로 일을 만들어 가는 쪽이 어울려요. 다만 지금 말씀하신 게 \"될지 안 될지\"만 궁금한 거라면, 그건 사주보다 준비 상태를 먼저 봐야 해요.",
    "특히 주의할 점은 돈과 시간을 함께 쓰는 사람이 생길 때예요. 함께 일할 사람이 있으면 역할과 결정권을 시작 전에 분명히 나누지 않으면, 일은 커지는데 수익이나 공로가 나눠지면서 힘만 드는 구조가 되기 쉬워요. 혼자 운영하거나 의사결정을 본인이 확실히 쥐는 형태가 더 부담이 적습니다.",
    "그래서 바로 매장을 내거나 큰 고정비를 들이기보다, 지금 하려는 사업이 수요가 있는지 작게 먼저 확인해 보길 권해요. 어떤 사업인지, 지금 준비된 자금과 고객·거래처가 어느 정도인지 알려주시면 그에 맞춰 시작 시점과 순서를 더 구체적으로 잡아 드릴게요."
  ],
  "basis": [],
  "crisis": false,
  "asksUser": true
}
```

## ja

### report.overview

- 스키마: 통과 · 글자 체계: ok · 9.2s · in 2729 (cache 2688) · out 574

```json
{
  "headline": "普段は堅実で穏やかに見えるけれど、いざという場面では自分を押し通す力が強い人",
  "summary": "生まれつき土台がしっかりしていて、物事を安定した目で見られる人です。周囲と足並みを合わせるのが苦にならない半面、自分のペースや身の丈に合ったやり方はなかなか崩しません。人がよい印象で入りやすい分、いったん決めたことに関しては押し切るような強さも持っています。自分の持ち分や縄張りを大切にしながら、仲間とはしっかり連帯していくタイプです。",
  "traits": [
    {
      "title": "揺るがない土台を持つ人",
      "body": "何かあっても大きく動揺せず、地に足をつけて構えます。周りが騒いでいる時ほど、落ち着いて現実を見定めるほうです。",
      "basis": "日干の戊と地支の辰・未が重なり、土の力が厚く整っているからです。"
    },
    {
      "title": "仲間を外さない分かち合い",
      "body": "ひとりで抱え込むより、気の合う相手と分け合いながら進むのが自然です。頼られれば応えたい気持ちも強く、身内への面倒見のよさにつながります。",
      "basis": "比肩と劫財が勢いを占め、日干のそばを固めているからです。"
    },
    {
      "title": "外へ向かう表現の芽",
      "body": "黙っているようでいて、心の中には出したい思いや発想を温めています。気を許した場では、その感性のまま言葉や手仕事として表に出すほうです。",
      "basis": "傷官が年支にあって、内にたまる力を外へしなやかに出す道があるからです。"
    },
    {
      "title": "頼まれると断れない面倒見",
      "body": "割に合わないと分かっていても、任されると引き受けてしまうことがあります。人の役に立つのが嫌いではなく、つい自分の手間が後回しになりがちです。",
      "basis": "己の劫財が時柱にあり、懐に入れた相手へ惜しみなく尽くすからです。"
    }
  ]
}
```

### report.strengths

- 스키마: 통과 · 글자 체계: ok · 3.7s · in 1837 (cache 1792) · out 225

```json
[
  {
    "title": "芯が強く、一度決めた道をぶれずに歩きます",
    "body": "生まれつき自分を支える力が厚いので、周囲に流されず、自分の足で立って進むほうです。迷ったときも軸がしっかりしています。"
  },
  {
    "title": "最後まで面倒を見る安心感があります",
    "body": "背負ったものは投げ出さず、地道に形にしていくので、そばにいる人が落ち着ける雰囲気を持っています。"
  },
  {
    "title": "蓄えた力を惜しみなく周りに分け与えます",
    "body": "自分の中に持ちきれないほどの元気や余裕があるとき、困っている人を放っておけず、手を貸すほうです。頼もしく映る場面が多いでしょう。"
  }
]
```

### report.decisions

- 스키마: 통과 · 글자 체계: ok · 6.3s · in 2343 (cache 2304) · out 378

```json
{
  "deciding": "人より先に質問を投げるより、自分の中である程度の目測が立ってから話し始めるほうです。地面を固めるように手順を踏んでいくので、即答を求められると一度持ち帰りたくなります。とはいえ一度腹が決まれば、周りが迷っていても動き出す切れ味があります。",
  "venturing": "最初から全力を注ぐより、まず小さく始めて様子を見るほうです。うまくいく感触がつかめてから、それまで取っておいた分をまとめて足していきます。失くしても立ち直れる範囲だけを先に出し、確かめるまでは本腰の分を温存しておきます。",
  "unsure": "確信が持てないときは、ひとりで同じところをぐるぐる考えるより、信頼できる相手に一度話して返ってくる言葉を聞くほうが早く落ち着きます。話しているうちに、なんとなく感じていた違和感や引っかかりに自分で気づけることが多いです。誰かの一言で背中を押されると、あとは早いです。",
  "afterDeciding": "いったん決めたことについては、周りから違う道を勧められても、そう簡単には覆しません。むしろ反対されるほど、自分の判断を守ろうとする面があります。十分に考えて決めたという自覚があるので、途中で鞍替えするより最後まで自分の足で進むほうです。"
}
```

### match.verdict

- 스키마: 통과 · 글자 체계: ok · 4.1s · in 3122 (cache 3072) · out 212

```json
{
  "headline": "揺るがない土と、流れて整える水。ぶつかりながらも支え合う組み合わせ",
  "summary": "芯がしっかりして押し切る力が強いほうと、まわりの流れを読んで相手に合わせていくほうが向き合うと、動き出す力と落ち着かせる力が交互に働きます。先に踏み込む力が強いので、物事がはっきり先へ進みやすい一方で、ペースの違いや表現の仕方のずれが小さな違和感として残りがちです。ただ、どちらか一方に引かれるのではなく、互いが持っていないものを補い合う形で、このふたりにしかできない運び方が生まれます。"
}
```

### flow.v2

- 스키마: 통과 · 글자 체계: ok · 49.7s · in 14433 (cache 14336) · out 4494

```json
{
  "overview": {
    "headline": "学び直しと準備に力を注ぎ、揺らぎは仕上げる速さで支える一年です",
    "body": "この一年は、外に向かって派手に広げるより、身につけたいことを理解し直し、できることを丁寧に整える方に重みが乗ります。日々の活動には後ろ盾を感じやすい一方で、周囲とのかかわりが増える時期ほど、予定や気持ちが揺れる場面が出てきます。ありがたいのは、その揺らぎの中でこれまでのやり方を見直し、自分で仕上げる力を育てられることです。うまくいきにくい場面では一度立ち止まり、頼れる人に相談しながら、急ぐことと急がないことを分けて進めると安定します。",
    "basisRefs": [
      "annual.pillar",
      "annual.stemGroup",
      "annual.branchGroup",
      "annual.support",
      "annual.friction",
      "cycle.daeun"
    ]
  },
  "career": {
    "headline": "今ある仕事を学び直し、精度と役割を成熟させることに向いた年です",
    "opportunity": "慣れた仕事の手順を再確認し、資料や説明の質を高める活動に力が乗ります。下書きや準備を整えて周囲に見せる進め方が、評価につながりやすい一年です。",
    "caution": "周囲とのかかわりが増える月は、追加の依頼や承認のはっきりしない仕事が重なり、仕上げと調整の負担が強まりがちです。範囲をはっきりさせずに引き受けると、既存の仕事まで手が回りにくくなります。",
    "action": "新しい仕事を始める前に、今回仕上げる成果物と引き受ける範囲を一つに絞ってください。",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "準備したものを仲間に見せ、意見をもらいながら進めると力になりやすい月です。"
      },
      {
        "monthIndex": 11,
        "note": "周囲との調整が増えるため、約束した範囲を紙に残しておくと安心です。"
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "annual.branchGroup",
      "annual.support",
      "cycle.daeunPhase",
      "month.07.groups",
      "month.11.friction"
    ]
  },
  "money": {
    "headline": "大きな収入の拡大より、支出と手持ちを整えることに重みが乗る年です",
    "opportunity": "これまでの支払いを見直し、無理のない範囲に整えることで心の余裕が生まれやすい年です。使うべきところと控えるところを分けて管理すると、流れが落ち着きます。",
    "caution": "財に縁のある月は、支払いや条件の変更が重なりやすく、入りが保証されるわけではありません。感情の流れで出費が膨らみやすいときに、予定外の買い物や借り増しを急ぐことには注意が必要です。",
    "action": "毎月の固定支出と来月必要になる金額を、月初めに一度書き出すようにしてください。",
    "monthLinks": [
      {
        "monthIndex": 10,
        "note": "活動と出費が結びつきやすいので、見積もりと支払いの期限を先に確認しておく月です。"
      },
      {
        "monthIndex": 12,
        "note": "出費と周囲とのやり取りが増えるため、年末を見据えて余裕分を確保してください。"
      }
    ],
    "basisRefs": [
      "aggregate.monthlyObservedGroups",
      "annual.support",
      "month.10.groups",
      "month.11.groups",
      "month.12.groups"
    ]
  },
  "romance": {
    "headline": "出会いの入り口は開かれますが、気持ちを急がず育むことが鍵です",
    "opportunity": "新しい出会いでは、自分の時間や興味を大切にしながら接する方が、自然なつながりに発展しやすい流れがあります。丁寧な受け答えや、少しずつ関心を見せ合う進め方が向いています。",
    "caution": "気持ちが大きく揺れる月は、相手の反応を急いで確かめたくなりがちです。結論を先に欲しがると、せっかくの関係の芽をせかせてしまい、すれ違いを生むことがあります。",
    "action": "相手を追いかけるより、まず自分の好きなことを一つ予定に入れて距離を保ってください。",
    "monthLinks": [
      {
        "monthIndex": 9,
        "note": "気持ちが大きく揺れやすいため、返事や結論は急がず数日置いてから判断するとよい月です。"
      },
      {
        "monthIndex": 3,
        "note": "出会いや接点が生まれやすい一方で、感情の行き違いにも注意が必要な月です。"
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "annual.friction",
      "month.09.friction",
      "month.03.interactions",
      "change.pivotMonths"
    ]
  },
  "relationships": {
    "headline": "頼る人を選んで協力し、任せきりにしない距離を保つと穏やかです",
    "opportunity": "信頼できる人に相談し、役割を分けて小さく協力することで、物事が安定して進みやすい一年です。意見をもらう中で、自分に足りないところに気づきやすくなります。",
    "caution": "忙しい月ほど、距離が近い人との衝突やすれ違いが増え、ちょっとした言い方に心が消耗しがちです。頼りすぎや、相手の都合を確かめずに進めることは、関係に負担を生みます。",
    "action": "人に頼むときは、お願いする内容と自分の判断する部分をあらかじめ切り分けて伝えてください。",
    "monthLinks": [
      {
        "monthIndex": 2,
        "note": "近しい人との行き違いが増えやすいので、連絡の確認を習慣にしておくと安心な月です。"
      },
      {
        "monthIndex": 3,
        "note": "協力が力を与える一方で、詰めが甘くなりやすいため、任せきりにしない月です。"
      }
    ],
    "basisRefs": [
      "annual.branchGroup",
      "annual.friction",
      "month.02.interactions",
      "month.03.interactions",
      "month.03.support"
    ]
  },
  "months": {
    "lead": "一年を通じて、学び直す力と周囲との揺らぎが交互に表れます。前もって整える月と、仕上げて締める月の違いを意識すると流れに乗りやすくなります。",
    "items": [
      {
        "monthIndex": 1,
        "headline": "静かな滑り出し、身近な人間関係を整える月",
        "focusDomain": "relationships",
        "body": "年のはじめは落ち着いた流れで、仕事でも人間関係でも波立ちにくい月です。近しい人との間に小さなすれ違いが生まれやすいため、予定や言葉を先に確認しておくと安心です。新しいことを始めるより、今ある環境を整えるのに向いています。",
        "action": "身近な人との連絡や予定を一度すり合わせておきましょう。",
        "basisRefs": [
          "month.01.support",
          "month.01.friction",
          "month.01.interactions"
        ]
      },
      {
        "monthIndex": 2,
        "headline": "すれ違いが増える、確認を怠らない月",
        "focusDomain": "relationships",
        "body": "前月より気持ちや予定の揺れが大きくなり、近しい人との行き違いが増えやすい月です。仕事では進み具合が不安定になるため、結論を急がず途中経過を共有すると安定します。思い込みで進めることを避けるだけで、無駄な摩擦が減ります。",
        "action": "決めごとはメモにして、相手と途中で一度確認してください。",
        "basisRefs": [
          "month.02.friction",
          "month.02.interactions",
          "month.02.vsPrev",
          "annual.friction"
        ]
      },
      {
        "monthIndex": 3,
        "headline": "後ろ盾が強まり、協力が進む一方で詰めも必要な月",
        "focusDomain": "career",
        "body": "サポートを受ける力が強まり、頼れる人との協力で仕事が進みやすい月です。ただ詰めが甘くなりやすい面もあり、任せきりにすると後で手戻りが出ます。出会いや接点も生まれやすいため、相手への気配りを忘れずに進めましょう。",
        "action": "任せた部分の最終確認だけは自分でするようにしてください。",
        "basisRefs": [
          "month.03.support",
          "month.03.groups",
          "month.03.groupsChanged",
          "month.03.interactions",
          "month.03.vsPrev"
        ]
      },
      {
        "monthIndex": 4,
        "headline": "潮目が変わり、学びと内面の充実へ向かう月",
        "focusDomain": "overall",
        "body": "ここで流れが変わり、外に広げるより学び直しや準備に重心が移ります。前月までの勢いを少し落とし、資料を読み直したり、自分の考えを整理したりする時間が有効です。無理に結果を求めず、土台を整える月と受け止めましょう。",
        "action": "気になっていたことを一つ選び、じっくり読み直す時間を取りましょう。",
        "basisRefs": [
          "month.04.support",
          "month.04.groups",
          "month.04.groupsChanged",
          "month.04.vsPrev",
          "change.pivotMonths"
        ]
      },
      {
        "monthIndex": 5,
        "headline": "進みが重く、立て込むものに振り回されやすい月",
        "focusDomain": "career",
        "body": "物事が思うように進まず、締め切りや作業に縛られやすい月です。集中は劣勢で、広げた予定がそのまま重みになって返ってきます。量を増やすより、今抱えているものを一つずつ片付けることが最も早い進み方です。",
        "action": "新しく始めるものを増やさず、手元のものを順に締めてください。",
        "basisRefs": [
          "month.05.support",
          "month.05.friction",
          "month.05.groups",
          "month.05.vsPrev"
        ]
      },
      {
        "monthIndex": 6,
        "headline": "再び流れが変わり、周囲の力を借りて持ち直す月",
        "focusDomain": "overall",
        "body": "前月の重さが少し抜けて、周囲の支えを得やすい方向に変わる月です。学んだことを実践に移し、人に相談しながら進めると力になります。ただし気持ちは再び揺れやすく、判断に迷ったときは一人で決めすぎないことが大切です。",
        "action": "進まない部分を整理し、信頼できる人に一度相談してください。",
        "basisRefs": [
          "month.06.support",
          "month.06.friction",
          "month.06.groups",
          "month.06.groupsChanged",
          "month.06.vsPrev",
          "change.pivotMonths"
        ]
      },
      {
        "monthIndex": 7,
        "headline": "地力が強まり、表現して見せるのに向く月",
        "focusDomain": "career",
        "body": "一年の中でも支えが大きく、準備してきたものを形にして見せる力が高まる月です。発想や下書きを仲間に示し、意見をもらう進め方が成果につながりやすくなります。自分の工夫を素直に披露する姿勢が、周囲の信頼を広げます。",
        "action": "完成させたい成果物を一つ選び、途中の形で誰かに見せてみましょう。",
        "basisRefs": [
          "month.07.support",
          "month.07.groups",
          "month.07.groupsChanged",
          "month.07.vsPrev"
        ]
      },
      {
        "monthIndex": 8,
        "headline": "表現が続く一方、約束や流れに縛られる月",
        "focusDomain": "career",
        "body": "力を出せる流れは続きますが、話が進みすぎたり決めごとが増えたりして、動きに縛りが出やすい月です。発想は明確でも、複数の話が同時に進むと仕上げが追いつきません。話す範囲を絞ると、力を失わずに済みます。",
        "action": "提案する話を一つに絞り、広げすぎないようにしてください。",
        "basisRefs": [
          "month.08.support",
          "month.08.friction",
          "month.08.groups",
          "month.08.interactions",
          "month.08.vsPrev"
        ]
      },
      {
        "monthIndex": 9,
        "headline": "力はあるが大きく揺れる、急がない月",
        "focusDomain": "romance",
        "body": "表現する力と支えはある一方で、一年の中で最も気持ちが大きく揺れる月です。恋愛や人間関係では相手の反応を急いで確かめたくなりますが、結論を先に欲しがると擦れ違いが深まります。判断は数日置いてから下すのが安全です。",
        "action": "返事や提案への結論は、一晩以上置いてから決めてください。",
        "basisRefs": [
          "month.09.support",
          "month.09.friction",
          "month.09.interactions",
          "month.09.vsPrev",
          "change.pivotMonths"
        ]
      },
      {
        "monthIndex": 10,
        "headline": "活動と出費が結びつく、見積もりを先に整える月",
        "focusDomain": "money",
        "body": "表現したことが形になったり、お金と結びついたりしやすい月です。そこで生じる支出や条件を先に確認しておくと流れが安定します。見積もりや期限を後回しにすると、後でまとめて負担になります。",
        "action": "かかる費用と支払いの期限を、先にリストにしておきましょう。",
        "basisRefs": [
          "month.10.support",
          "month.10.friction",
          "month.10.groups",
          "month.10.groupsChanged",
          "month.10.interactions",
          "month.10.vsPrev"
        ]
      },
      {
        "monthIndex": 11,
        "headline": "調整が重なり、出費とやり取りが増える月",
        "focusDomain": "relationships",
        "body": "周囲との調整が増え、出費ややり取りが重なりやすい月です。約束の範囲が曖昧だと、頼んだことと頼まれたことが混ざって消耗します。自分が引き受ける内容を明記し、任せるところを絞ることで穏やかに進められます。",
        "action": "引き受けたことを紙に残し、範囲をはっきりさせてください。",
        "basisRefs": [
          "month.11.support",
          "month.11.friction",
          "month.11.groups",
          "month.11.interactions",
          "month.11.vsPrev"
        ]
      },
      {
        "monthIndex": 12,
        "headline": "揺れの大きい締めくくり、余裕を確保して整える月",
        "focusDomain": "money",
        "body": "支えは戻りますが、一年の終わりも気持ちと予定が大きく揺れる月です。出費と周囲とのやり取りが増えるため、年末を見据えた余裕分を早めに確保しておくと安心です。慌ただしさに押されて、確認を抜かさないことが仕上げになります。",
        "action": "年末に必要になる分を先に分け、残りだけで済ませるようにしてください。",
        "basisRefs": [
          "month.12.support",
          "month.12.friction",
          "month.12.groups",
          "month.12.interactions",
          "month.12.vsPrev"
        ]
      }
    ]
  },
  "closing": {
    "items": [
      {
        "title": "仕上げるものを一つに決める",
        "body": "新しい仕事や提案を始める前に、今回完成させる成果物と引き受ける範囲を一つに絞ってください。",
        "sourceKeys": [
          "career",
          "overview"
        ]
      },
      {
        "title": "月初めに支出と期限を書き出す",
        "body": "毎月のはじめに固定支出と次に必要になる金額を書き出し、支払いの期限を先に確認してください。",
        "sourceKeys": [
          "money",
          "months"
        ]
      },
      {
        "title": "判断は一晩置いてから下す",
        "body": "気持ちが揺れるときほど返事や結論を急がず、数日置いてから決める習慣を持ってください。",
        "sourceKeys": [
          "romance",
          "relationships"
        ]
      }
    ]
  }
}
```

### consult.first

- 스키마: 통과 · 글자 체계: 5곳 — title: 한글이 섞였다 · 6.5s · in 4860 (cache 0) · out 503

```json
{
  "title": "사업 시작 여부",
  "bubbles": [
    "사업을 시작하는 방식 자체는 잘 맞을 수 있습니다. 다만 지금 바로 크게 여는 것보다, 작게 시작해 본 뒤 상황을 바라보며 확장하는 쪽을 권합니다.",
    "원국에 土가 다섯 개나 있고 비견·겁재가 강한 편이라, 남의 지시를 오래 따르기보다 자신의 판단과 리듬으로 움직일 때 힘이 잘 나오는 구조입니다. 혼자 무언가를 꾸리고 방향을 정하는 일 자체는 성향과 잘 맞습니다.",
    "다만 이 힘은 '추진은 강하지만 한 번에 몰아붙이기 쉽다'는 부담도 함께 가집니다. 시작할 때는 함께 하는 사람이 있다면 역할과 결정권을 먼저 나눠 놓고, 처음부터 큰 고정비나 빌린 돈을 지는 대신 시장에 실제 수요가 있는지 작은 규모로 확인해 보는 것이 안전합니다.",
    "지금 검토 중인 사업의 성격과, 이미 준비가 어느 정도 되어 있는지에 따라 답이 달라집니다. 지금 하고 싶은 사업의 형태가 어떤지, 그리고 처음 몇 달은 수입이 없어도 버틸 수 있는 상황인지 알려주시면 그에 맞춰 더 구체적으로 말씀드릴 수 있습니다."
  ],
  "basis": [
    {
      "criterionId": "용신금_희신토_비겁과다",
      "claim": "비겁이 과다한 구조라 독립적인 판단과 추진은 강하지만 몰아붙이기 쉬우므로 작게 시작해 확장하는 편이 안전하다."
    }
  ],
  "crisis": false,
  "asksUser": true
}
```

## en

### report.overview

- 스키마: 통과 · 글자 체계: ok · 7.3s · in 2734 (cache 2688) · out 475

```json
{
  "headline": "Even-tempered on the outside, with an inner self that leans hard on its own steady ground",
  "summary": "Tends to read calm and settled, and in many ways that calm is real. There is a natural weight to this temperament, a slow and sure way of standing that other people pick up on without being told. Underneath it, though, the private side runs on its own steady ground rather than on anyone else's expectations. Decisions come from an inner settledness more than from being persuaded, and once the mind is made up it does not shift easily.",
  "traits": [
    {
      "title": "Holds a steady center",
      "body": "Does not get knocked around easily by moods or opinions. There is a rooted quality to the way things are approached, and even surprises tend to be absorbed without much visible reaction.",
      "basis": "Earth runs thick through the chart, so the core temper sits on its own firm footing."
    },
    {
      "title": "Moves at a chosen pace",
      "body": "Rarely rushes, even when others are pushing. The preference is to let things settle before acting, which can look unhurried to people who want a faster answer.",
      "basis": "Companions dominate the structure, and when same-side forces gather that heavily, momentum is steadier than it is quick."
    },
    {
      "title": "Keeps a private measuring stick",
      "body": "Other people's approval matters less than an inner sense of what fits. That makes the person dependable, though it can read as immovable once a line has been drawn.",
      "basis": "The Day Master, Earth, leans strong, and a strong self tends to weigh things against its own scale first."
    },
    {
      "title": "Lets out what needs room",
      "body": "There is a small outlet where built-up effort gets released into making, refining, or speaking with a pointed edge. It keeps the heaviness from turning inward in a way that has nowhere to go.",
      "basis": "The Hurting Officer in the Year Branch and the useful Metal direction give steady force a channel to flow outward."
    }
  ]
}
```

### report.strengths

- 스키마: 통과 · 글자 체계: ok · 4.0s · in 1886 (cache 1792) · out 258

```json
[
  {
    "title": "Holds steady when things get uncertain",
    "body": "There is a grounded, unhurried quality to how decisions unfold. Rather than getting swept up in a moment, the temperament tends to stay rooted and let noise settle before moving."
  },
  {
    "title": "Carries responsibilities for a long time without letting them slip",
    "body": "Once something is taken on, it tends to be carried quietly through thick and thin. People around this kind of temperament learn they can lean on it and it will not bend easily."
  },
  {
    "title": "Turns raw effort into something tangible",
    "body": "The heavy, settled energy wants to make things real rather than just talk about them. Given room to shape and build, it tends to channel dense persistence into work you can actually see or use."
  },
  {
    "title": "Warms a room by simply being present",
    "body": "Because the inner ground is sturdy, there is a calm and steady atmosphere that others read as reassuring. Quiet rooms and slow, honest conversations tend to bring out the best in this temperament."
  }
]
```

### report.decisions

- 스키마: 통과 · 글자 체계: ok · 4.2s · in 2362 (cache 2304) · out 251

```json
{
  "deciding": "Decisions lean on what is already familiar and well tested rather than on gathering a wide range of new information. Once a way of doing things has proven itself, the choice comes quickly and without much second-guessing.",
  "venturing": "Tends to enter new ground with a full and steady footing rather than a cautious first step, trusting an inner solidity to carry through. Losing is not something planned around in fine detail, but recovery is assumed to be possible because the base underneath feels secure.",
  "unsure": "When certainty is missing, the instinct is to keep turning the matter over privately, holding the ground until it settles on its own. A decision speeds up when there is something concrete and dependable to lean on, a familiar routine or a person whose word has held before.",
  "afterDeciding": "Once the mind is made up, outside talk that pushes in another direction is heard but does not loosen the grip. The course stays set, and something already settled is not likely to be reopened without a strong and practical reason."
}
```

### match.verdict

- 스키마: 통과 · 글자 체계: ok · 2.7s · in 3117 (cache 3072) · out 168

```json
{
  "headline": "A sturdy heart and an exacting eye, each adjusting to the other's pace",
  "summary": "One side carries a settled, unhurried core that leans on habit and familiar ground; the other moves through the world with a quick, assessing gaze and holds things to a standard. Together they tend to soften each other's rough edges, the first lending steadiness where the second feels pressure to perform, the second lending clarity where the first could otherwise coast. The friction is mostly a matter of timing and expression, one speaking through presence and the other through precision, so small moments of misreading can feel larger than they are."
}
```

### flow.v2

- 스키마: 통과 · 글자 체계: ok · 39.4s · in 14345 (cache 14336) · out 3660

```json
{
  "overview": {
    "headline": "A year where producing and showing work gathers real force, but the late-year unrest asks for pace and scope to be held carefully.",
    "body": "The year leans toward a supportive, steady rhythm that favors turning ideas into visible output and getting them out in front of others. The main challenge is not a shortage of inner strength but a pattern of instability that rises and falls, strongest near the year's end. Momentum is real but has to be protected by deciding what to finish and by not letting several demands run at once. The sensible use of this year is to concentrate force on a few clear deliverables and pace the rest gently.",
    "basisRefs": [
      "annual.stemGroup",
      "annual.branchGroup",
      "annual.friction",
      "change.pivotMonths",
      "natal.strength",
      "natal.yongsin"
    ]
  },
  "career": {
    "headline": "A strong year for turning ideas into finished, presentable work rather than for quietly maintaining the old routine.",
    "opportunity": "Work that becomes drafts, documents, mock-ups, or public deliverables gains momentum, especially in the expressive middle months. Showing an early version of planned work and collecting reactions goes more smoothly than holding it back for long polishing.",
    "caution": "The ease of producing quickly and the strength to complete many pieces at once are separate things. When several requests overlap, especially toward the year's end, the finishing stage is where focus and schedule get strained first.",
    "action": "Before taking on any new task, write down the one deliverable and its scope to be finished this round.",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "A favorable stretch to present work and turn accumulated ideas into a concrete result."
      },
      {
        "monthIndex": 9,
        "note": "Output remains strong but surrounding friction is heavy; protect the one result already in motion."
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "aggregate.monthlyObservedGroups",
      "month.07.groups",
      "month.08.groups",
      "month.09.groups",
      "change.pivotMonths"
    ]
  },
  "money": {
    "headline": "A year for tightening the flow of money through timing and management rather than expecting a sharp rise in income.",
    "opportunity": "Money-linked activity appears in bursts, most clearly around early and late months, but usually alongside friction. The practical gain lies in organizing existing income, checking regular outflows, and preparing a buffer for uneven months rather than chasing a new source.",
    "caution": "The instability that peaks near the end of the year tends to show up as overlapping expenses, delayed settlements, or requests that move the cost beyond what was planned first.",
    "action": "Set a small reserve for the uneven stretch near year's end and review recurring payments before that period begins.",
    "monthLinks": [
      {
        "monthIndex": 11,
        "note": "Wealth activity is present but heavily shaken; delay large optional spending."
      },
      {
        "monthIndex": 12,
        "note": "A month to settle accounts and confirm numbers rather than start new money movement."
      }
    ],
    "basisRefs": [
      "month.10.groups",
      "month.11.groups",
      "month.11.friction",
      "month.12.groups",
      "month.12.friction",
      "annual.branchGroup"
    ]
  },
  "romance": {
    "headline": "A calm opening for new connections in the middle months, with no forced outcome in either direction.",
    "opportunity": "New encounters carry a light, expressive quality in the middle of the year, a good time for warm but unhurried approach and honest self-expression. If a connection has begun, the same months favor showing oneself naturally rather than pressing for a quick decision.",
    "caution": "If a relationship deepens, the heavy friction around autumn asks for slower pacing; deciding too fast against a shaken backdrop can read a passing mood as the whole picture.",
    "action": "When interest appears, let the pace of contact be a little slower than the impulse of the moment.",
    "monthLinks": [
      {
        "monthIndex": 8,
        "note": "A warm stretch for showing interest and enjoying conversation without pushing for an answer."
      },
      {
        "monthIndex": 9,
        "note": "Feeling can rise but surroundings are stirred; avoid reading one moment as final."
      }
    ],
    "basisRefs": [
      "month.07.groups",
      "month.08.groups",
      "month.09.groups",
      "month.09.friction"
    ]
  },
  "relationships": {
    "headline": "People become more reachable in the middle months, while late-year friction calls for clear limits on what gets shared or promised.",
    "opportunity": "Cooperation and easy contact rise with the supportive middle months, a good time to ask for help, share information, and widen the circle on concrete tasks. Small favors given and received move more smoothly here than formal obligations.",
    "caution": "Near the end of the year, too many people's needs overlapping at once turns ordinary connection into load; being available to everyone at the same time drains more than it builds.",
    "action": "When several people ask at once, name which request can be answered now and which has to wait.",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "A good month to reach out and ask for support on a specific task."
      },
      {
        "monthIndex": 12,
        "note": "Keep boundaries clear; avoid taking on every simultaneous request."
      }
    ],
    "basisRefs": [
      "annual.branchGroup",
      "month.03.groups",
      "month.07.groups",
      "month.11.friction",
      "month.12.friction"
    ]
  },
  "months": {
    "lead": "The year opens quietly, gathers a real supportive push in the expressive middle, then closes with the heaviest instability. The productive stretch is real; the late stretch needs pacing and clear limits.",
    "items": [
      {
        "monthIndex": 1,
        "headline": "A quiet start with practical concerns in view",
        "focusDomain": "money",
        "body": "The year begins without strong disturbance, and attention falls on practical, result-linked matters. It is a reasonable month to review numbers and define what the work should produce. Little is forced, so it suits steady preparation over bold moves.",
        "action": "Use the calm to list the outcomes worth pursuing this year.",
        "basisRefs": [
          "month.01.support",
          "month.01.friction",
          "month.01.groups",
          "month.01.interactions"
        ]
      },
      {
        "monthIndex": 2,
        "headline": "Tension rises even while the same concerns stay",
        "focusDomain": "relationships",
        "body": "The calm gives way to a busier, more unsettled feel, though the underlying concerns are unchanged. Contacts and requests may multiply faster than they can be absorbed. It is a month for short, clear communication rather than widening commitments.",
        "action": "Keep replies brief and avoid accepting new long-term obligations in the moment.",
        "basisRefs": [
          "month.02.support",
          "month.02.friction",
          "month.02.groups",
          "month.02.interactions",
          "month.02.vsPrev"
        ]
      },
      {
        "monthIndex": 3,
        "headline": "Support firms up and people draw closer",
        "focusDomain": "relationships",
        "body": "The feeling of being backed grows stronger, and cooperation with others becomes easier. Shared work and small favors flow better than they did a month earlier. Some friction remains, so the gain is in connection, not in rushing.",
        "action": "Make one concrete ask of a person whose help would move a task forward.",
        "basisRefs": [
          "month.03.support",
          "month.03.friction",
          "month.03.groups",
          "month.03.interactions",
          "month.03.vsPrev"
        ]
      },
      {
        "monthIndex": 4,
        "headline": "A turning month where the push eases off",
        "focusDomain": "career",
        "body": "The support that was rising now slackens, and the focus shifts toward preparation and learning rather than outward action. It is a good moment to study, revise, and gather material for the productive stretch ahead. The pressure is lower, so steady internal work fits well.",
        "action": "Use the lighter pressure to finish reading or preparing the material needed later.",
        "basisRefs": [
          "month.04.support",
          "month.04.friction",
          "month.04.groups",
          "month.04.vsPrev"
        ]
      },
      {
        "monthIndex": 5,
        "headline": "A holding pattern more than a push",
        "focusDomain": "overall",
        "body": "Energy feels contained, and things that move do so slowly. It is a month suited to careful, single-threaded work rather than launching anything new. Many strands are tied together, which favors review over expansion.",
        "action": "Keep the current plan intact and resist the urge to start something extra.",
        "basisRefs": [
          "month.05.support",
          "month.05.friction",
          "month.05.groups",
          "month.05.interactions",
          "month.05.vsPrev"
        ]
      },
      {
        "monthIndex": 6,
        "headline": "A pivot back toward action and expression",
        "focusDomain": "career",
        "body": "The contained feel loosens, and momentum starts to return along with a rise in contact. The shift favors moving prepared ideas into form and showing them. It is a transition point, so it rewards getting the first version out rather than waiting for perfection.",
        "action": "Deliver one early version of something that has been prepared.",
        "basisRefs": [
          "month.06.support",
          "month.06.friction",
          "month.06.groups",
          "month.06.vsPrev"
        ]
      },
      {
        "monthIndex": 7,
        "headline": "The most supportive month for producing and showing work",
        "focusDomain": "career",
        "body": "Backing is at its strongest and the mood is calm, with expression and shared effort moving well together. This is the clearest window to turn ideas into visible output and to let others see the work. Push concrete deliverables forward here.",
        "action": "Schedule the presentation or completion of one key piece of work for this stretch.",
        "basisRefs": [
          "month.07.support",
          "month.07.friction",
          "month.07.groups",
          "month.07.vsPrev"
        ]
      },
      {
        "monthIndex": 8,
        "headline": "Warmth and output continue, with connection easy",
        "focusDomain": "romance",
        "body": "The supportive, expressive flow carries on, and personal connection feels lighter and easier. It suits open conversation and honest self-expression in both work and private life. Some binding is present, so depth grows more than speed.",
        "action": "Spend unhurried time in a conversation without pressing for a decision.",
        "basisRefs": [
          "month.08.support",
          "month.08.friction",
          "month.08.groups",
          "month.08.interactions",
          "month.08.vsPrev"
        ]
      },
      {
        "monthIndex": 9,
        "headline": "Strong output meets the year's heaviest unrest",
        "focusDomain": "overall",
        "body": "The drive to produce remains strong, but the surrounding movement is at its most unstable. Everything seems to be moving at once, which can scatter what the earlier months built. This is a protecting month: guard the one result already in motion rather than adding new ones.",
        "action": "Hold the current priority firm and redirect anything new to a later date.",
        "basisRefs": [
          "month.09.support",
          "month.09.friction",
          "month.09.groups",
          "month.09.interactions",
          "month.09.vsPrev"
        ]
      },
      {
        "monthIndex": 10,
        "headline": "A partial settling with money matters coming into view",
        "focusDomain": "money",
        "body": "The unrest eases somewhat, and attention turns from pure output toward practical, money-linked concerns. The feel is calmer than the previous month, so it suits reviewing costs and checking where money actually went. Gains are modest, so management matters more than reach.",
        "action": "Go over one category of spending and note what can be trimmed.",
        "basisRefs": [
          "month.10.support",
          "month.10.friction",
          "month.10.groups",
          "month.10.interactions",
          "month.10.vsPrev"
        ]
      },
      {
        "monthIndex": 11,
        "headline": "Instability returns strongly around practical matters",
        "focusDomain": "money",
        "body": "The sense of being shaken rises sharply again, and it lands on practical, result-driven concerns. Money and concrete obligations can shift unexpectedly, so this is a month to delay optional spending and keep numbers in sight. Little is settled easily now.",
        "action": "Postpone any large or optional expense until the turbulence passes.",
        "basisRefs": [
          "month.11.support",
          "month.11.friction",
          "month.11.groups",
          "month.11.interactions",
          "month.11.vsPrev"
        ]
      },
      {
        "monthIndex": 12,
        "headline": "A closing month for settling numbers and clear limits",
        "focusDomain": "relationships",
        "body": "Support returns a little, but the friction stays heavy, and many contacts and demands run at once. The useful move is to settle accounts, confirm promises, and set firm boundaries on how much gets taken on. It is a month for closing, not starting.",
        "action": "Settle the year's outstanding numbers and decline what cannot be finished now.",
        "basisRefs": [
          "month.12.support",
          "month.12.friction",
          "month.12.groups",
          "month.12.interactions",
          "month.12.vsPrev"
        ]
      }
    ]
  },
  "closing": {
    "items": [
      {
        "title": "Finish one defined deliverable at a time",
        "body": "Before starting anything new, write down the single result and its scope to complete this round.",
        "sourceKeys": [
          "career",
          "overview"
        ]
      },
      {
        "title": "Keep a buffer for the uneven year-end stretch",
        "body": "Set aside a small reserve and review recurring payments before the instability of late autumn and winter arrives.",
        "sourceKeys": [
          "money",
          "months"
        ]
      },
      {
        "title": "Hold the priority firm when everything moves at once",
        "body": "In the most shaken months, protect the one result already in motion and redirect new requests to a later date.",
        "sourceKeys": [
          "career",
          "months"
        ]
      }
    ]
  }
}
```

### consult.first

- 스키마: 통과 · 글자 체계: ok · 5.8s · in 4866 (cache 0) · out 365

```json
{
  "title": "Is starting a business a good idea",
  "bubbles": [
    "You can make a business work, but the critical question is not whether you are capable of it; it is what kind of business and how you structure the decision-making. Your chart is very self-strong, with a heavy concentration of earth energy and companion-type influences. That gives you stamina, persistence, and a strong preference for running things your own way rather than taking direction from others. Independent work fits that temperament well.",
    "The load worth checking is practical. A strong companion-heavy setup often means you absorb a lot of responsibility and find it hard to delegate or step back, so the business can quickly turn into a one-person operation where everything depends on you. Before choosing a venture, ask which parts would require daily operations, staffing, or fixed costs. Those are the parts most likely to exhaust you, not the creative or direction-setting side.",
    "Given the information so far, testing demand first makes more sense than opening right away. Start with a clear offer, talk to real potential customers, and see whether people actually pay before committing to rent, inventory, or full-time staff. Also settle ownership and roles early if anyone else is involved, because a companion-heavy structure means unclear boundaries with partners or co-owners cost you more than they would for others."
  ],
  "basis": [],
  "crisis": false,
  "asksUser": false
}
```

## zh

### report.overview

- 스키마: 통과 · 글자 체계: ok · 7.3s · in 2634 (cache 2560) · out 467

```json
{
  "headline": "看似随和好相处，其实内里有一把很难撼动的尺",
  "summary": "天性踏实厚重，待人接物不端着，容易跟周围打成一片。但这份随和不是没主见，而是心里自有稳固的一套标准和节奏。一旦认准的事，往往不声不响地做到底，旁人很难左右。所以相处久了会觉察到，表面温和的背后，其实是很有分量、很不轻易让步的一个人。",
  "traits": [
    {
      "title": "站稳就往前推",
      "body": "认定的事不靠一时冲动撑，而是先在心里打稳地基，再一步步往前走。遇到阻力也不太绕开，倾向于正面扛过去。节奏看着慢，但每一步都扎实。",
      "basis": "戊土日干身边尽是比肩、劫财，自己这边分量为重，撑起一股持续往前推的劲。"
    },
    {
      "title": "越在意越不声张",
      "body": "真正想要的东西，反而很少挂在嘴上说。习惯先把准备做足，等差不多了才让人看见。旁人以为还在观望，其实心里已经在动了。",
      "basis": "时柱己未劫财贴身相伴，心思藏在行动的背面，不在言语里先显露。"
    },
    {
      "title": "在意自己的节奏",
      "body": "跟人配合没问题，但不愿被推着走。什么事都希望按自己舒服的步调来，被催了会下意识往后退或更沉默。不是难商量，是节奏被打乱会浑身不自在。",
      "basis": "土气厚实而木气不显，对抗性的外力不多，更倾向于按自己既定的章法推进。"
    },
    {
      "title": "心里有把尺",
      "body": "表面好说话，其实对人对事都有自己的一套判断标准。遇到和标准冲突的事，很少当场翻脸，但也不会轻易点头，往往先按下不动。",
      "basis": "印星在月干护着日干，标准先由内而发，不太依赖外界的眼色来定调。"
    }
  ]
}
```

### report.strengths

- 스키마: 통과 · 글자 체계: ok · 2.9s · in 1798 (cache 1792) · out 185

```json
[
  {
    "title": "天生根基扎实，扛得住事",
    "body": "属于推进力强的一类，心里有股稳稳的底气。遇到波折不会轻易散掉，反而能站稳脚跟，慢慢把局面再撑起来。"
  },
  {
    "title": "习惯自己把事情扛下来",
    "body": "不喜欢把麻烦推给别人，能自己动手的往往就自己做了。旁人觉得吃力的事，常被默默接过去，直到落地才松一口气。"
  },
  {
    "title": "做事有股持续不断的韧劲",
    "body": "一旦认准了方向，不用人盯着也会一步步往前走。不是靠一时冲劲，而是靠日复一日的坚持，把该做的磨出来。"
  }
]
```

### report.decisions

- 스키마: 통과 · 글자 체계: ok · 4.3s · in 2262 (cache 2176) · out 244

```json
{
  "deciding": "不会到处搜罗资料再慢慢比对，心里先有一个基本的判断，剩下的花不了多少时间。比较看重这件事跟自己一贯的做法合不合，合得上就快，合不上也不勉强。",
  "venturing": "不会一上来就把手头的东西全压进去，习惯先拿出一部分试试水，看到有起色、方向对了再一点点加。输掉的部分要能在不伤到平时的日子这个范围内，这样才睡得着。",
  "unsure": "自己一个人想容易在原地打转，越想越拿不准。这种时候更愿意开口问人，把心里的顾虑摊开来讲，话一说出口反而能分清楚哪些是真担心、哪些只是绕圈。有人点一句，方向就快了。",
  "afterDeciding": "决定的时候已经花过力气想过，所以定了以后不太会因为旁边几句不同意见就改。真要走下去，外头的杂音多半听听就过，顶多在小处调整，大方向不会轻易推倒重来。"
}
```

### match.verdict

- 스키마: 통과 · 글자 체계: ok · 2.8s · in 3046 (cache 2944) · out 146

```json
{
  "headline": "一方扛得住事，一方沉得下心，像石与水的组合",
  "summary": "两个人遇到一起，会自然形成一方在前面稳住局面、另一方在后面细致打理的配合。彼此身上都有对方需要的踏实感，相处久了，对方的存在会变成一种安心。不过一个习惯向外承担、一个习惯向内推敲，遇到事情时的节奏和开口的时机常常对不上，容易在同一个问题上绕出不同的力气。这种差异不是谁对谁错，而是需要慢慢磨合的地方。"
}
```

### flow.v2

- 스키마: 통과 · 글자 체계: ok · 31.3s · in 14314 (cache 14208) · out 2948

```json
{
  "overview": {
    "headline": "沉淀已有积累、把成果收尾的一年，力气宜聚不宜散",
    "body": "这一年适合把已经积累的东西重新整理并展示出来，而不是急着开辟全新方向。支撑与牵动同时存在，前半段偏于收紧和压抑，中段起起伏伏、后段波动放大，节奏并不均匀。最该集中力气的地方，是每次都挑出一件真正要做完的事，把它推进到能交付的程度。面铺得过宽，容易被多线任务和临时请求分散，反而拖缓收尾。",
    "basisRefs": [
      "annual.pillar",
      "annual.stemGroup",
      "annual.support",
      "annual.friction"
    ]
  },
  "career": {
    "headline": "有利展示积累与收窄范围，胜过硬冲新方向的一年",
    "opportunity": "把已经完成的工作整理成说明或方案，接受评价与展示成果的活动有劲。适合改进熟悉工作里的小问题，把可重复的做法做稳。",
    "caution": "展示成果的机会和把所有后续追加请求都接下的余力要分开看。上半年压着难施展，中后段又波折多，超出原定范围会拖累正在收尾的事。",
    "action": "开始新任务之前，先把这次要完成的成果和承担的范围写清楚。",
    "monthLinks": [
      {
        "monthIndex": 4,
        "note": "节奏转紧的一月，宜先减掉一条非必要的线"
      },
      {
        "monthIndex": 6,
        "note": "用这段时间确认为止的进度，别急着加新目标"
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "natal.strength",
      "month.04.support",
      "month.06.support"
    ]
  },
  "money": {
    "headline": "以既有工作的稳步收入为重，控制范围与预留余量",
    "opportunity": "收入更多靠已有工作稳定维持，年初和年末与金钱相关的活动较活跃，适合盘点项目和清理应收款项。",
    "caution": "中间几个月并非进账高峰，反而容易因铺开太多事带来成本与时间上的压力，扩大支出或新增大额安排都需谨慎。",
    "action": "对每一笔涉及钱的事，先写清金额范围和预计收尾时间再答应。",
    "monthLinks": [
      {
        "monthIndex": 1,
        "note": "适合清点账目、处理与金钱相关的既有安排"
      },
      {
        "monthIndex": 11,
        "note": "波动放大，先稳住现金流再谈新增支出"
      }
    ],
    "basisRefs": [
      "aggregate.monthlyObservedGroups",
      "annual.support",
      "month.01.groups",
      "month.11.groups"
    ]
  },
  "romance": {
    "headline": "对新的相遇持开放心态，关系推进宜慢不宜急",
    "opportunity": "在新的相遇中，坦率表达想法、保持自然往来会较顺，适合先建立轻松的了解，不必急于确认彼此的位置。",
    "caution": "这一年里更看重自我空间和距离，若为了推进关系而过度主动或反复追问，反而容易把节奏打乱。",
    "action": "有中意的新对象时，先把见面和聊天维持在舒服的距离，给自己留余地。",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "表达更顺畅的时段，适合自然地增加交流"
      },
      {
        "monthIndex": 12,
        "note": "年末情绪起伏大，关系上避免急着下结论"
      }
    ],
    "basisRefs": [
      "annual.branchGroup",
      "month.01.groups",
      "month.07.groups",
      "month.12.groups"
    ]
  },
  "relationships": {
    "headline": "熟悉的人更能帮上忙，临时扩大的往来易生消耗",
    "opportunity": "靠已经熟识的人脉获得支持会较稳，把需要协作的事交给熟悉、信得过的人去接，也更容易落地。",
    "caution": "卷入他人的竞争或临时请求时，边界容易被拉扯，勉强帮忙或替人兜底会消耗自己的余力。",
    "action": "答应别人的协作请求前，先说明自己能投入的时间上限。",
    "monthLinks": [
      {
        "monthIndex": 3,
        "note": "适合借熟悉的关系推进协作，但要守住分工边界"
      },
      {
        "monthIndex": 9,
        "note": "人际波动明显的时段，避免夹进他人的争执"
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "annual.branchGroup",
      "month.03.groups",
      "month.09.friction"
    ]
  },
  "months": {
    "lead": "这一年节奏并不均匀：年初较平稳，春夏转紧、多有拉扯，中后段起伏放大，年末波动明显。每个阶段都宜先定好那一件事，再往前推进。",
    "items": [
      {
        "monthIndex": 1,
        "headline": "平稳起步，宜清点与整理",
        "focusDomain": "money",
        "body": "开年较为平静，适合把既有的项目和账目拿出来盘点，处理与金钱或工作相关的老安排。这个阶段不急着定大方向，先把手上的事情理清。",
        "action": "列一份手头事项清单，标出已经收尾和仍在进行的部分。",
        "basisRefs": [
          "month.01.support",
          "month.01.friction",
          "month.01.groups"
        ]
      },
      {
        "monthIndex": 2,
        "headline": "牵动变多，先别急着摊开",
        "focusDomain": "overall",
        "body": "这月波动比上月明显，临时变动和外在拉扯增多，容易分散注意力。适合守住既定节奏，避免在情绪驱动下新增太多目标。",
        "action": "对临时提议先搁一两天，确认必要再回应。",
        "basisRefs": [
          "month.02.support",
          "month.02.friction",
          "month.02.vsPrev"
        ]
      },
      {
        "monthIndex": 3,
        "headline": "借熟悉的人把事情往前推",
        "focusDomain": "relationships",
        "body": "协作与借力的氛围较上月亮起，适合通过熟悉的人把既有安排推进。但边界要事先讲清，避免替人兜底。",
        "action": "协作时把分工和责任范围写明白。",
        "basisRefs": [
          "month.03.support",
          "month.03.groups",
          "month.03.interactions"
        ]
      },
      {
        "monthIndex": 4,
        "headline": "节奏收紧，宜做减法",
        "focusDomain": "career",
        "body": "前一段的轻松感收住，任务变重、气氛偏沉，是这一年里节奏转紧的节点。适合减少并行事项，聚焦最需要收尾的那一件。",
        "action": "从当下事项里挑出一条非必要的线，暂时放下。",
        "basisRefs": [
          "month.04.support",
          "month.04.friction",
          "month.04.groupsChanged"
        ]
      },
      {
        "monthIndex": 5,
        "headline": "被缠住的一月，宜守不宜攻",
        "focusDomain": "overall",
        "body": "这个月有被事务缠住的感觉，进度容易停滞。与其硬推，不如回头核对细节、修补小问题，把能稳住的先稳住。",
        "action": "只处理眼前能闭环的小事，暂停主动铺新摊子。",
        "basisRefs": [
          "month.05.support",
          "month.05.friction",
          "month.05.groups"
        ]
      },
      {
        "monthIndex": 6,
        "headline": "进度回稳，趁机结清旧事",
        "focusDomain": "career",
        "body": "比起上月，压着的感觉有所缓解，是确认为止进度、把旧任务结清的节点。适合盘点成果，别急着加新目标。",
        "action": "整理一份到目前的产出清单，标出可交付和待补的部分。",
        "basisRefs": [
          "month.06.support",
          "month.06.groups",
          "month.06.vsPrev"
        ]
      },
      {
        "monthIndex": 7,
        "headline": "表达顺畅，适合把想法拿出来",
        "focusDomain": "romance",
        "body": "支撑感明显增强，想法和表达都较顺畅，适合把草案、提案或心里的话自然地说出来。人际与情感上的交流都更轻松。",
        "action": "趁状态好，把拖着的方案或念头先写成一版草稿。",
        "basisRefs": [
          "month.07.support",
          "month.07.groups",
          "month.07.vsPrev"
        ]
      },
      {
        "monthIndex": 8,
        "headline": "有劲却被牵住，宜收敛动作",
        "focusDomain": "overall",
        "body": "依旧有支撑，但事务之间的牵扯让行动不够自由。适合集中做既有的事，避免同时开新口子。",
        "action": "把这一周要做的三件事写下来，只做这三件。",
        "basisRefs": [
          "month.08.support",
          "month.08.friction",
          "month.08.interactions"
        ]
      },
      {
        "monthIndex": 9,
        "headline": "波动最明显，宜稳住再走",
        "focusDomain": "relationships",
        "body": "这是全年起伏最大的月份，外在牵动密集，人际、工作上都易有拉扯。适合退一步稳住情绪，先处理人际边界，再谈推进。",
        "action": "面对冲突先不回应，隔天再定怎么处理。",
        "basisRefs": [
          "month.09.support",
          "month.09.friction",
          "month.09.interactions"
        ]
      },
      {
        "monthIndex": 10,
        "headline": "波动略缓，宜回到具体事务",
        "focusDomain": "career",
        "body": "比起上月，牵动有所收敛，适合回到具体事务，把前段震荡中被打乱的事一件件补回来。",
        "action": "挑一件被搁置的手头事，安排时间做完它。",
        "basisRefs": [
          "month.10.support",
          "month.10.friction",
          "month.10.vsPrev"
        ]
      },
      {
        "monthIndex": 11,
        "headline": "波动再起，守住现金流",
        "focusDomain": "money",
        "body": "变化又变多，与钱相关的事项容易出波动。适合先稳住现有现金流，避免在这月上马新增大额支出。",
        "action": "核对下月的固定支出，预留一笔缓冲。",
        "basisRefs": [
          "month.11.support",
          "month.11.friction",
          "month.11.groups"
        ]
      },
      {
        "monthIndex": 12,
        "headline": "情绪起伏大，宜收束全年",
        "focusDomain": "overall",
        "body": "年末支撑与波动同时增强，事情不少而情绪易起落。适合做收束而非启新，把全年的事结干净。",
        "action": "完成一件拖到最后的事，给这一年收尾。",
        "basisRefs": [
          "month.12.support",
          "month.12.friction",
          "month.12.interactions"
        ]
      }
    ]
  },
  "closing": {
    "items": [
      {
        "title": "每次只推一件事",
        "body": "开始任何新任务前，先写下这次要完成的那一件成果和范围。",
        "sourceKeys": [
          "career",
          "overview"
        ]
      },
      {
        "title": "波动大的月份先退一步",
        "body": "遇到密集拉扯的时段，先隔天再回应，别在情绪里做决定。",
        "sourceKeys": [
          "months",
          "relationships"
        ]
      },
      {
        "title": "留一笔缓冲再动钱",
        "body": "涉及钱的安排先写清金额和收尾时间，并预留一笔机动款。",
        "sourceKeys": [
          "money",
          "months"
        ]
      }
    ]
  }
}
```

### consult.first

- 스키마: 통과 · 글자 체계: ok · 5.8s · in 4814 (cache 0) · out 399

```json
{
  "title": "是否适合创业",
  "bubbles": [
    "比起进入大公司、在固定框架里做事,自己定方向、按自己的节奏来推动的方式更适合你。这不是说你马上就能顺利赚钱,而是说你的性格在能自主安排的局面里更容易发挥出来。",
    "你的盘里比肩、劫财这类与自我、伙伴、可支配资源相关的力量很重,而克制、约束、被管理的官星完全没有。这意味着你不太喜欢被规则和上级压着走,更习惯亲力亲为、说了就去做。适合创业,但更适合小团队、一人主导或平起平坐的搭档模式,一旦合作就要先把决定权和分工写清楚,否则容易因意见不合卡住。",
    "真正要判断的是你现在准备到什么程度:有没有验证过愿意付费的客人、第一笔收入从哪里来、能承受多久没进账。如果这些还没着落,先以副业或接单的方式试两三个月,比直接租店面、投固定成本稳得多。"
  ],
  "basis": [
    {
      "criterionId": "daymaster_strong_bijie_excess",
      "claim": "比劫旺而官星缺,自主主导、亲力亲为的创业型方式比受管束的工作更合适"
    },
    {
      "criterionId": "use_god_metal_shang_guan",
      "claim": "用神为金,适合以伤官类型的表达、技术输出与自主运营来泄旺气"
    }
  ],
  "crisis": false,
  "asksUser": true
}
```
