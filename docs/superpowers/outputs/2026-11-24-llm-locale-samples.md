# 언어별 샘플 생성 평가 — 2026-11-24

- 모델: ko=deepseek-v4-pro, ja=deepseek-v4-pro, en=deepseek-v4-pro, zh=deepseek-v4-pro (상담 deepseek-v4-pro)
- 테스트 사주: 1993-04-17 14:30 여성(서울) · 궁합 상대 1990-10-25 15:20 남성 · 흐름 2027 · 상담 발화 "사업해도 되나요" 류
- 총 소요 63.5s (언어 병렬) · 추정 비용 $0.0314

> 볼 것: ① 그 언어로 처음 쓴 글처럼 읽히는가(번역투·한국 비유) ② 사주 용어·숫자·호칭이 없는가 ③ 제목이 칩에 들어갈 길이인가 ④ 흐름 v2 지연이 예산 안인가

## 요약

| 언어 | 항목 | 스키마 | 글자 체계 | 가장 긴 제목(상한) | 가장 긴 헤드라인(상한) | 가장 긴 본문 | 지연 | 토큰 | 비고 |
|---|---|---|---|---|---|---|---|---|---|
| ja | report.overview | 통과 | ok | 11/20 (0.55) | 28 | 182 | 7.3s | in 2729 (cache 0) · out 600 |  |
| ja | report.strengths | 통과 | ok | 30/20 (1.50) | - | 74 | 4.9s | in 1836 (cache 0) · out 341 |  |
| ja | report.decisions | 통과 | ok | - | - | 136 | 5.7s | in 2340 (cache 1024) · out 400 |  |
| ja | match.verdict | 통과 | ok | - | 18 | 186 | 3.4s | in 3121 (cache 0) · out 200 |  |
| ja | flow.v2 | **실패** | - | - | - | - | 39.4s | in 14469 (cache 0) · out 4162 | schema: [{"path":"interpretation","message":"Unrecognized key: \"sections\""},{"path":"sections","message":"Invalid input: expected object, received undefined"}] |
| ja | consult.first | 통과 | ok | 18/20 (0.90) | - | 203 | 2.9s | in 4939 (cache 0) · out 180 |  |
| en | report.overview | 통과 | ok | 31/44 (0.70) | 75 | 410 | 5.6s | in 2735 (cache 0) · out 437 |  |
| en | report.strengths | 통과 | ok | 48/44 (1.09) | - | 175 | 3.7s | in 1887 (cache 768) · out 241 |  |
| en | report.decisions | 통과 | ok | - | - | 323 | 3.5s | in 2363 (cache 1152) · out 275 |  |
| en | match.verdict | 통과 | ok | - | 57 | 438 | 2.6s | in 3120 (cache 768) · out 143 |  |
| en | flow.v2 | 통과 | ok | 43/66 (0.65) | 116/138 | 706 | 35.9s | in 14380 (cache 0) · out 3863 |  |
| en | consult.first | 통과 | ok | 36/44 (0.82) | - | 719 | 6.4s | in 4949 (cache 0) · out 544 |  |
| zh | report.overview | 통과 | ok | 7/14 (0.50) | 24 | 130 | 5.4s | in 2679 (cache 0) · out 420 |  |
| zh | report.strengths | 통과 | ok | 12/14 (0.86) | - | 41 | 3.2s | in 1843 (cache 0) · out 205 |  |
| zh | report.decisions | 통과 | ok | - | - | 59 | 2.8s | in 2307 (cache 1152) · out 211 |  |
| zh | match.verdict | 통과 | ok | - | 29 | 158 | 2.8s | in 3090 (cache 0) · out 160 |  |
| zh | flow.v2 | 통과 | ok | 9/21 (0.43) | 18/39 | 147 | 29.7s | in 14398 (cache 0) · out 3265 |  |
| zh | consult.first | 통과 | ok | 7/14 (0.50) | - | 106 | 4.6s | in 4937 (cache 0) · out 401 |  |

## ja

### report.overview

- 스키마: 통과 · 글자 체계: ok · 7.3s · in 2729 (cache 0) · out 600

```json
{
  "headline": "人に合わせるのが上手いのに、実は自分の土台を頑固に守る人",
  "summary": "周囲と調子を合わせるのが苦にならず、その場の空気に自然に溶け込めるタイプです。でも内側には譲れない自分の感性や暮らしのリズムがしっかりあって、結局は自分のペースを崩しません。頼まれると断りにくい面はありますが、いざとなると自分で納得できる形に仕上げてしまう気骨があります。人の評価に振り回されるより、手応えのある日常を地道に積み上げていくことに喜びを感じる人です。",
  "traits": [
    {
      "title": "空気に溶け込む愛想",
      "body": "初対面でも壁を作らず、相手に合わせて話を広げられます。愛想よく振る舞えるので、輪の中心でなくても居心地のいい場所を自然に確保します。",
      "basis": "日干の戊土が柔らかく周りを包み込む性質で、正財の気配りを年柱の入り口に載せているからです。"
    },
    {
      "title": "頑固な自分の土台",
      "body": "表向きは合わせても、生活のリズムや価値観の中核はなかなか他人に譲りません。押し付けられると無言の抵抗で自分の形を守りがちです。",
      "basis": "比肩と劫財が日干の周りに揃い、自分側の重みが土のように積み重なっているからです。"
    },
    {
      "title": "地道に積み上げる実直さ",
      "body": "派手な方法より、毎日こつこつ続けることに力を発揮します。急な変化より、手をかけた分だけ形になっていく手応えを信じます。",
      "basis": "五行のほとんどを土が占め、日干と同じ気が身の内を深く支えているからです。"
    },
    {
      "title": "内に尖る感覚",
      "body": "黙っていても美しさや出来栄えへのこだわりは鋭く、手を抜いた仕事には自分が一番がっかりします。その感受性が、磨き上げる職人気質につながります。",
      "basis": "不足しがちな外への発散を傷官が担い、金の気が感性のとがりを保っているからです。"
    }
  ]
}
```

### report.strengths

- 스키마: 통과 · 글자 체계: ok · 4.9s · in 1836 (cache 0) · out 341

```json
[
  {
    "title": "生まれつき地盤がしっかりしていて、少々のことでは揺らぎません",
    "body": "内側にどっしりした芯があるので、周りが慌てる場面でも落ち着いて構えていられます。頼れる存在として自然と人が集まりやすい傾向があります。"
  },
  {
    "title": "仲間と力を合わせて物事を大きく育てるのが得意です",
    "body": "一人で抱え込むより、周囲と組んで進めることで力を発揮します。自分の役割をしっかり果たしながら、場の雰囲気をまとめていく側に回りがちです。"
  },
  {
    "title": "アイデアや感性を形にして外へ出す瞬発力があります",
    "body": "内にためたものを、ふとした拍子に言葉や作品としてぱっと表現できます。自分の世界をきちんと持っていて、それを周りに伝える工夫ができるタイプです。"
  },
  {
    "title": "実直に積み上げた信頼が、長く続く縁につながります",
    "body": "派手さはなくても、日々コツコツと誠実に動くので、気づけば深い繋がりが育っています。無理に自分を変えるより、持ち味をそのまま活かすほど力を発揮します。"
  }
]
```

### report.decisions

- 스키마: 통과 · 글자 체계: ok · 5.7s · in 2340 (cache 1024) · out 400

```json
{
  "deciding": "情報を長く集めるより、自分がしっくりくるかどうかを基準にさっと方針を固めます。周りが迷っている間も、自分なりの感触が得られると先に道を選びがちです。一度決めた枠から外れる選択肢は、最初から候補に入れない傾向があります。",
  "venturing": "失っても後悔しない分だけを先に出して、様子を見るより、納得できればまとまった分を一度に載せるほうです。途中で少しずつ足すのは性に合わず、始めるときに大体の掛け分を決めてしまいます。ただし、傷つきたくない場所にまで手を出すより、守れる範囲をぼんやり意識して動きます。",
  "unsure": "迷ったら、他人に聞く前にまず黙って自分の中で繰り返し確かめます。誰かの言葉より、もう一度手元の材料を見返して納得できる形が見つかると、動きが早くなります。周りから急かされると、かえって口を閉ざして考える時間を延ばしがちです。",
  "afterDeciding": "周りから別の案を出されると、一度決めたことでも表面では聞き入れた顔をしつつ、結局は自分の判断で進み直します。納得して決めたことなら、反対意見があっても引っ込めずにやり通そうとします。ただし、相手と正面から揉めるより、聞くふりをして結局はもとの道に戻るやり方を取りがちです。"
}
```

### match.verdict

- 스키마: 통과 · 글자 체계: ok · 3.4s · in 3121 (cache 0) · out 200

```json
{
  "headline": "引き合う芯の強さ、ぶつかり合う土と水",
  "summary": "どっしりと構えて周囲を支えようとする性質と、状況に合わせて流れを読みながら動く性質が出会うと、お互いに「いま何を大事にするか」の間合いが自然と違ってきます。この違いは、一人では見落としがちだった角度に気づかせてくれるため、決めるときの視野を広げる助けになります。一方で、押しの強さと受け流す動きがかみ合わず、もどかしさや小さなすれ違いとして顔を出す場面も少なくありません。"
}
```

### flow.v2

- 스키마: 실패 · 글자 체계: - · 39.4s · in 14469 (cache 0) · out 4162 · schema: [{"path":"interpretation","message":"Unrecognized key: \"sections\""},{"path":"sections","message":"Invalid input: expected object, received undefined"}]

```json
null
```

#### flow.v2 재시도
> 첫 시도는 위와 같이 구조 오류로 실패했다(v2 는 한 번만 시도한다 — 언어와 무관한 알려진 취약점). 같은 조건으로 한 번 더 돌린 결과:
- 스키마: 통과 · 글자 체계: ok · 36.2s · in 14469 (cache 14464) · out 3980

```json
{
  "overview": {
    "headline": "広げるより整える年。学び直しと協力が、成果への近道になります",
    "body": "この一年は、新しいことを次々と増やすより、これまで積み上げてきた仕事や人間関係を見直して整えることに力が向きます。前半は理解を深め、方針を確認する時間にすると、途中の揺れに振り回されにくくなります。一方で、周囲と力を合わせる場面が多い分、やることと役割を最初に決めておかないと、後から負担がかさむ恐れがあります。まずは既にあるものを丁寧に仕上げ、必要な協力だけを選ぶ進め方が、一年を安定させるポイントです。",
    "basisRefs": [
      "annual.stemGroup",
      "annual.branchGroup",
      "annual.support",
      "annual.friction",
      "cycle.daeun"
    ]
  },
  "career": {
    "headline": "慣れた仕事を深く見直し、評価に備える年です",
    "opportunity": "これまで関わってきた仕事の内容や進め方を見直し、完成度を上げる活動に追い風が吹きます。新しいことを派手に増やすより、これまでの作業を整理して説明できる形にまとめるのが強みになります。",
    "caution": "同時にいくつもの案件を広げると、仕上げの段階で集中が分散しがちです。目立つ新しい役割より、既存の仕事の範囲を守ることのほうが現実的な負担になります。",
    "action": "新しい仕事を始める前に、この先仕上げる成果物を一つに絞ってください。",
    "monthLinks": [
      {
        "monthIndex": 4,
        "note": "これまでの作業を整理し、方針を確認し直すのに向きます。"
      },
      {
        "monthIndex": 6,
        "note": "学んだことを仕事に戻す手順を整えると成果につながります。"
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "cycle.daeun",
      "month.04.groups",
      "month.06.groups"
    ]
  },
  "money": {
    "headline": "収入より、決まった出費を整えて無駄を減らす年です",
    "opportunity": "収支を書き出し、いつも繰り返す支出と予定外の出費を分けて確認する作業が向いています。何にいくら使うかを先に決めることで、後からの支払いに余裕が生まれます。",
    "caution": "人づきあいや急な話の流れで、思ったより支出の範囲が広がりやすい時期があります。勢いで金額や範囲を決めると、後から調整が難しくなります。",
    "action": "相手の話に乗る前に、その月に使える金額の上限を先に決めておいてください。",
    "monthLinks": [
      {
        "monthIndex": 10,
        "note": "収支の計画を見直し、使う先を絞る確認に向きます。"
      },
      {
        "monthIndex": 11,
        "note": "支出の範囲を広げすぎないよう、上限を守る時期です。"
      }
    ],
    "basisRefs": [
      "month.01.groups",
      "month.10.groups",
      "month.11.groups",
      "month.12.groups"
    ]
  },
  "romance": {
    "headline": "新しい出会いに急がず、自分の基準を確かめる年です",
    "opportunity": "新しい出会いの場では、相手を判断するより先に、自分が何を望んでいるかを落ち着いて確認するのに向いています。距離をゆっくり取りながら観察する進め方が、無理のない関係を選ぶ助けになります。",
    "caution": "期待が先に立つと、相手のペースと自分のペースがずれたときに疲れやすくなります。出会いの数より、一人ひとりとのやり取りの深さを意識すると落ち着きます。",
    "action": "次に誰かと会うときは、初めから結論を出さず、二度目の会話で判断するよう心がけてください。",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "自分が楽しく感じる時間の取り方を見直すと、出会いの見え方が変わります。"
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "month.03.groups",
      "month.07.groups",
      "month.09.friction"
    ]
  },
  "relationships": {
    "headline": "助け合いは強い分、役割を決めてから動く年です",
    "opportunity": "誰かと力を合わせ、お互いの得意な部分を出すことで物事が進む場面が増えます。ただし、最初に誰が何を担うか、どこまで手伝うかを言葉にしてから動くのが効果的です。",
    "caution": "頼まれるままに引き受けていると、気づかないうちに自分の仕事と相手の仕事が混ざって消耗します。親しさのまま範囲を広げると、後から調整が難しくなります。",
    "action": "誰かと組むときは、手伝う期間と範囲を先に一言伝えてください。",
    "monthLinks": [
      {
        "monthIndex": 3,
        "note": "周囲との連絡を整え、協力の範囲を確認するのに向きます。"
      },
      {
        "monthIndex": 9,
        "note": "役割と負担を分け直し、同時進行を抑える時期です。"
      }
    ],
    "basisRefs": [
      "annual.branchGroup",
      "month.03.groups",
      "month.07.groups",
      "month.09.friction"
    ]
  },
  "months": {
    "lead": "前半は見直しと整理、後半は自分の表現を動かす流れに移ります。比劫の月は協力が進みつつ、同時に進めすぎないことが肝心です。",
    "items": [
      {
        "monthIndex": 1,
        "headline": "穏やかに方針を整える滑り出しです",
        "focusDomain": "career",
        "body": "年の初めは波が大きく立たず、これからの進め方を落ち着いて確認できる時期です。仕事では日々の収支や成果を整理し、一年の優先順位を決めるのに向いています。",
        "action": "今年仕上げたい仕事と、後回しにできることを分けて書き出してください。",
        "basisRefs": [
          "month.01.support",
          "month.01.friction",
          "month.01.groups"
        ]
      },
      {
        "monthIndex": 2,
        "headline": "周囲との枠組みが一度揺れる月です",
        "focusDomain": "relationships",
        "body": "前月に決めた予定が、周囲の状況とぶつかって調整を迫られやすい時期です。相手に合わせようとして予定を重ねると、お互いの負担が増えます。",
        "action": "変更が出たときは、譲れる部分と譲れない部分を分けて伝えてください。",
        "basisRefs": [
          "month.02.friction",
          "month.02.groups",
          "month.02.interactions",
          "month.02.vsPrev"
        ]
      },
      {
        "monthIndex": 3,
        "headline": "協力の土台を固めるのに向く月です",
        "focusDomain": "relationships",
        "body": "誰かと組んで進める動きが強まり、支えを得やすい一方、関係の取り方が問われます。助け合いの範囲を先に決めておくと、後々の行き違いを防げます。",
        "action": "協力を頼む相手と、任せる仕事の範囲を一度確認してください。",
        "basisRefs": [
          "month.03.support",
          "month.03.groups",
          "month.03.interactions"
        ]
      },
      {
        "monthIndex": 4,
        "headline": "これまでの仕事を仕上げ直す転換点です",
        "focusDomain": "career",
        "body": "新しいことを増やすより、今ある仕事の整理と完成に重心が移る月です。これまでの進め方を見直し、評価に備えて成果をまとめ直すのに向いています。",
        "action": "保留にしていた作業を一つ選び、最後まで仕上げる段取りを決めてください。",
        "basisRefs": [
          "month.04.support",
          "month.04.groups",
          "month.04.groupsChanged",
          "month.04.vsPrev"
        ]
      },
      {
        "monthIndex": 5,
        "headline": "動きを抑え、計画を固めることに集中します",
        "focusDomain": "overall",
        "body": "外部の動きが小さく、むしろ自分の内側に向き合う時期です。無理に外へ広げず、進行中のことを丁寧に整えるのが落ち着きます。",
        "action": "大きな決定は先送りにし、今の予定の見直しだけを進めてください。",
        "basisRefs": [
          "month.05.support",
          "month.05.friction",
          "month.05.groups"
        ]
      },
      {
        "monthIndex": 6,
        "headline": "学んだ内容を仕事に戻す転換点です",
        "focusDomain": "career",
        "body": "身につけた知識や情報を、実際の作業の進め方に反映させる流れが出てきます。理解したことをどう形にするかを整理するのに向く月です。",
        "action": "この半年で得た学びを、仕事で使える手順に一つ落とし込んでください。",
        "basisRefs": [
          "month.06.support",
          "month.06.groups",
          "month.06.vsPrev"
        ]
      },
      {
        "monthIndex": 7,
        "headline": "自分の言葉と工夫を動かす好機です",
        "focusDomain": "career",
        "body": "支えが強く、考えを表現して周囲に伝えるのに勢いが出やすい時期です。自分の案を下書きの段階で見せ、意見をもらう進め方が成果につながります。",
        "action": "作った案を一人で温めず、誰かに見せて意見を聞いてください。",
        "basisRefs": [
          "month.07.support",
          "month.07.groups",
          "month.07.vsPrev"
        ]
      },
      {
        "monthIndex": 8,
        "headline": "表現は強いが、進め方を縛られない月です",
        "focusDomain": "overall",
        "body": "自分の考えを形にする力は続きますが、周囲の事情で進め方が束縛されやすい時期です。動きを出しながらも、決めつけずに柔軟な段取りを保つのが肝心です。",
        "action": "順番や方法にこだわりすぎず、まず一部分だけ進めて様子を見てください。",
        "basisRefs": [
          "month.08.support",
          "month.08.friction",
          "month.08.groups"
        ]
      },
      {
        "monthIndex": 9,
        "headline": "大きな揺れのなかで方向を選び直す転換点です",
        "focusDomain": "relationships",
        "body": "周囲との予定や関係が大きく動き、あちこちで同時に調整を迫られる月です。勢いのまま返事をすると負担がかさむため、優先順位を明確にすることが必要です。",
        "action": "今月は掛け持ちを控え、最も重要な一事にだけ時間を割いてください。",
        "basisRefs": [
          "month.09.support",
          "month.09.friction",
          "month.09.interactions",
          "month.09.vsPrev"
        ]
      },
      {
        "monthIndex": 10,
        "headline": "収支と予定を整え直す月です",
        "focusDomain": "money",
        "body": "前月の揺れから少し落ち着き、お金とやることを整理する流れに移ります。使う先と金額を見直し、無理のない範囲に戻すのに向いています。",
        "action": "今月の出費を書き出し、削れる項目を一つ決めてください。",
        "basisRefs": [
          "month.10.support",
          "month.10.groups",
          "month.10.vsPrev"
        ]
      },
      {
        "monthIndex": 11,
        "headline": "出費の範囲を引き締める月です",
        "focusDomain": "money",
        "body": "お金の動きは小さくなりますが、周囲とのやり取りで支出が広がりやすい時期です。勢いで金額を決めると後で調整が難しくなるため、上限を守るのが大切です。",
        "action": "誰かから話が出ても、その場で金額を決めず一度持ち帰ってください。",
        "basisRefs": [
          "month.11.friction",
          "month.11.groups",
          "month.11.interactions"
        ]
      },
      {
        "monthIndex": 12,
        "headline": "一年を締めながら、負担をひとつずつ片付けます",
        "focusDomain": "overall",
        "body": "支えは戻ってきますが、年末に向けて予定と支出が重なりやすい締めの月です。残っている仕事と支払いを整理し、来年に持ち越すものを絞るのに向いています。",
        "action": "積み残した用事を書き出し、年内に済ませることと来年に回すことを分けてください。",
        "basisRefs": [
          "month.12.support",
          "month.12.friction",
          "month.12.groups"
        ]
      }
    ]
  },
  "closing": {
    "items": [
      {
        "title": "仕上げる成果物を一つに絞る",
        "body": "新しいことを始める前に、今年中に完成させる仕事や課題を一つだけ先に決め、最後まで仕上げてください。",
        "sourceKeys": [
          "career",
          "overview"
        ]
      },
      {
        "title": "協力の範囲を先に言葉にする",
        "body": "誰かと組むときは、手伝える期間と担当する仕事の範囲を最初に伝えて、負担の重なりを防いでください。",
        "sourceKeys": [
          "relationships",
          "career"
        ]
      },
      {
        "title": "使う金額の上限を先に決める",
        "body": "人づきあいや急な話の流れで勢い任せにしないよう、その月に使える金額をあらかじめ決めて守ってください。",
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

- 스키마: 통과 · 글자 체계: ok · 2.9s · in 4939 (cache 0) · out 180

```json
{
  "title": "私、事業を始めても大丈夫でしょうか？",
  "bubbles": [
    "事業に合うかという点では、自分で方針を決めて進めるやり方は向いています。周囲と比べたり人に合わせたりするより、自分で段取りを組み、淡々と積み上げる形が力を出しやすい組み合わせです。\n\nただ「大丈夫か」は、適性と今の準備状況の二つに分けて考える必要があります。適性だけで開業すべきとは言えません。今の収入の見込みや固定費、しばらく収入がなくても生活できる余裕がどれくらいあるかが、判断を変える材料になります。"
  ],
  "basis": [],
  "crisis": false,
  "asksUser": null
}
```

## en

### report.overview

- 스키마: 통과 · 글자 체계: ok · 5.6s · in 2735 (cache 0) · out 437

```json
{
  "headline": "Easygoing on the outside, yet unshakable once a private standard takes hold",
  "summary": "There is a warm, steady presence that puts people at ease in groups, and a deep self-sufficiency that does not lean on others for direction. Because the core temperament is sturdy, energy tends to pool rather than scatter, which makes for slow, deliberate decisions that are hard to overturn once made. The pull is toward carrying things oneself, often quietly, while still appearing unhurried to those nearby.",
  "traits": [
    {
      "title": "Moves at an unhurried pace",
      "body": "Decisions come slowly and are rarely rushed. Comfort comes from staying with what is familiar and letting things settle before acting.",
      "basis": "The Day Master sits amid several Friend and Rob Wealth companions, so the instinct is to hold steady rather than chase after novelty."
    },
    {
      "title": "Carries it alone",
      "body": "When something weighs on the mind, the first move is to absorb it and work it through privately. Asking for help tends to come late, if at all.",
      "basis": "So much Earth gathers around the chart that the native quietly reinforces her own side instead of reaching outward."
    },
    {
      "title": "Courteous without giving ground",
      "body": "Polite and accommodating on the surface, yet firm underneath. Once a line has been drawn, small pressures do not move it.",
      "basis": "The strong Day Master is fed further by Resource and backed by companions, leaving little room for outside demands to shift her footing."
    },
    {
      "title": "Finds release in making things",
      "body": "The built-up inner force needs an outlet, and it clears best through focused, tangible work such as shaping, refining, or organizing what is in front of her.",
      "basis": "With companions overflowing and Output as the balancing valve, Metal is the useful channel that eases the accumulated weight."
    }
  ]
}
```

### report.strengths

- 스키마: 통과 · 글자 체계: ok · 3.7s · in 1887 (cache 768) · out 241

```json
[
  {
    "title": "Holds steady when everything around is shifting",
    "body": "There is a solid, grounded core to this temperament; when plans change suddenly, the instinct is simply to stay put and keep working rather than get swept along."
  },
  {
    "title": "Builds trust through quiet reliability",
    "body": "People tend to know that once something is agreed on, it will be followed through. There is little need to chase or check, because the follow-through simply happens."
  },
  {
    "title": "Sees the practical middle path in a disagreement",
    "body": "In a room full of competing voices, the pull is toward finding what can actually be done rather than who wins the argument, which often settles things sooner than expected."
  },
  {
    "title": "Keeps a gentle, steady warmth toward others",
    "body": "There is an instinct to look out for people quietly, offering support in small everyday ways rather than grand gestures, and that steadiness tends to make others feel at ease."
  }
]
```

### report.decisions

- 스키마: 통과 · 글자 체계: ok · 3.5s · in 2363 (cache 1152) · out 275

```json
{
  "deciding": "Tends not to answer on the spot, preferring to let the situation settle while watching how people around are leaning. A decision usually firms up once a clear step forward appears rather than after weighing every possibility. What matters most is whether it feels dependable in practice, not whether it looks good on paper.",
  "venturing": "Leans toward staking only what could be lost without real damage, then adding more after the first result shows itself. A single oversized leap is not the natural move. The line is usually drawn where the loss would still leave the day intact and recoverable.",
  "unsure": "Circles a decision alone for a long while, but it rarely resolves until spoken aloud to someone reliable. Hearing it in words, or catching another person's reaction to it, is what cuts the loop short. A trusted outside voice tends to settle things faster than more private thinking.",
  "afterDeciding": "Once a choice is settled, later opinions from the sidelines tend not to pull it back open. The inclination is to stay the course quietly rather than reopen what was already worked through. Revisiting a finished matter mildly irritates more than it helps."
}
```

### match.verdict

- 스키마: 통과 · 글자 체계: ok · 2.6s · in 3120 (cache 768) · out 143

```json
{
  "headline": "One pushes forward, the other steadies the ground beneath",
  "summary": "The pull between these two runs deep: what one instinctively gathers and guards, the other feels as a need to hold and manage. Each carries a steadiness the other reaches for, the same solid temperament appearing as patient force on one side and quiet persistence on the other. The tension shows up most as a difference in how much pressure feels right to apply, one leaning toward holding a line firmly, the other toward easing the load."
}
```

### flow.v2

- 스키마: 통과 · 글자 체계: ok · 35.9s · in 14380 (cache 0) · out 3863

```json
{
  "overview": {
    "headline": "A year that rewards producing and showing your own work, with a genuine push needed only in the tense final quarter",
    "body": "The strongest thread this year is self-expression: what moves smoothly is turning ideas into something visible and putting it in front of others, and this gathers real force once the middle of the year passes. The opening stretch, by contrast, is quieter and spends more energy on standards, tasks, and internal adjustment than on clear wins. For work and relationships both, the companions energy helps widen the room you work in, while several later months bring pressure and friction that reward a slower, better-bounded pace. The useful focus is to keep producing and sharing, and to treat the pressurized final months as a time to choose what to finish rather than to force everything forward at once.",
    "basisRefs": [
      "annual.stemGroup",
      "annual.branchGroup",
      "annual.support",
      "aggregate.monthlyObservedGroups",
      "change.pivotMonths",
      "annual.friction"
    ]
  },
  "career": {
    "headline": "A good year to shape ideas into drafts and present finished work, with the pressure landing in the final quarter",
    "opportunity": "Work that turns ideas into written or built outputs gains momentum, and showing an early version to gather reactions goes more smoothly than polishing for a long time. Collaborative energy also helps the role widen naturally when finished work is packaged as a proposal.",
    "caution": "The opening months favor setting standards and aligning on tasks more than expecting quick, visible results. Later in the year, the strain appears not in producing the work but in the follow-through, where extra scope and pressing requests can pile up and scatter the effort already in place.",
    "action": "When a piece of work is shown and new requests follow, write down the scope to take on next to the deliverable rather than absorbing every addition on the spot.",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "A favorable stretch for turning ideas into drafts and showing early versions to gather feedback."
      },
      {
        "monthIndex": 9,
        "note": "Output peaks, but friction rises at the same time, so present finished work while keeping the scope tightly bounded."
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "month.07.groups",
      "month.08.groups",
      "month.09.groups",
      "month.09.friction",
      "change.pivotMonths"
    ]
  },
  "money": {
    "headline": "A year for pinning down prices, spending, and delivery terms rather than counting on income to climb by itself",
    "opportunity": "Money-related threads appear at both ends of the year, which favors confirming the value of work being done and setting clear terms on what is delivered. The quieter middle is a better time to audit recurring costs and smooth out the gaps in how work is estimated and settled.",
    "caution": "The mid-year pressure and the friction of the final months can push unplanned spending and rushed commitments. New requests arriving during a busy stretch are where cost and schedule overrun, unless the scope and price are set before the work begins.",
    "action": "Before starting any new piece of work, write down the scope, the price, and the delivery date together, and keep a small buffer for what is not yet confirmed.",
    "monthLinks": [
      {
        "monthIndex": 1,
        "note": "Income-related themes open the year, favoring a clear list of what is being paid for and confirmed early."
      },
      {
        "monthIndex": 11,
        "note": "Wealth themes return but friction runs high, so protect payment terms rather than expanding commitments."
      }
    ],
    "basisRefs": [
      "month.01.groups",
      "month.02.groups",
      "month.04.support",
      "month.10.groups",
      "month.11.groups",
      "month.12.groups"
    ]
  },
  "romance": {
    "headline": "The door to new connections opens through expression and shared activity, with the warmest stretch in the later half",
    "opportunity": "For a new connection, being open about interests and taking part in shared, expressive settings goes more smoothly than staying reserved. The mid-year pull toward self-expression makes it easier to show who you are and to respond to the pace of someone else without forcing it.",
    "caution": "In the pressured later months, the warmth of a new connection and the strain of a busy schedule can pull in opposite directions. When everything feels urgent, deciding things quickly or reading too much into a single exchange is where misalignment tends to grow.",
    "action": "Let a new connection unfold at the pace of actual time spent together, and avoid big promises during the busiest weeks.",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "Warmth and expressiveness pick up, a stretch suited to meeting people through shared activities."
      },
      {
        "monthIndex": 9,
        "note": "Attraction feels strong but friction is high, so slow the pace and avoid quick conclusions."
      }
    ],
    "basisRefs": [
      "annual.branchGroup",
      "month.07.groups",
      "month.08.groups",
      "month.09.groups",
      "month.09.friction",
      "month.12.groups"
    ]
  },
  "relationships": {
    "headline": "Companionship helps widen the network, but several strained months make alignment more valuable than adding contacts",
    "opportunity": "The friendly current through the year supports widening contact and leaning on a few trusted people when work is shown or decisions are made. Relationships deepen more through shared tasks and mutual favors than through large gatherings.",
    "caution": "The tense stretches in the later months make misunderstandings and competing demands more likely. Saying yes to everything out of good faith during these weeks tends to overfill the schedule and blur who is responsible for what.",
    "action": "When someone asks for a commitment during a busy stretch, restate the request and the deadline out loud before agreeing, so the expectation is shared rather than assumed.",
    "monthLinks": [
      {
        "monthIndex": 3,
        "note": "Support strengthens, a good moment to align on roles and expectations with people involved in the same work."
      },
      {
        "monthIndex": 12,
        "note": "The year closes with high friction, so clarify responsibilities instead of adding last-minute commitments."
      }
    ],
    "basisRefs": [
      "annual.branchGroup",
      "aggregate.monthlyObservedGroups",
      "month.03.support",
      "month.09.friction",
      "month.11.friction",
      "month.12.friction"
    ]
  },
  "months": {
    "lead": "The year opens quietly on standards and tasks, turns clearly toward self-expression and visible work from mid-year, and closes with strong friction that rewards finishing over expanding.",
    "items": [
      {
        "monthIndex": 1,
        "headline": "A quiet start built on tasks and standards",
        "focusDomain": "overall",
        "body": "The year opens without much noise, with the emphasis on tasks, standards, and working through what is already on the table. It is a stretch for checking details and confirming expectations rather than launching anything dramatic.",
        "action": "List the recurring tasks and mark the one step in each that could be cut or simplified.",
        "basisRefs": [
          "month.01.support",
          "month.01.friction",
          "month.01.groups",
          "month.01.interactions"
        ]
      },
      {
        "monthIndex": 2,
        "headline": "Momentum dips as friction rises",
        "focusDomain": "relationships",
        "body": "Compared with the calm opening, this month is more unsettled, with clashing currents around the schedule and the people involved. The same task-based themes continue, but they meet more resistance and need extra patience with coordination.",
        "action": "Delay decisions that depend on several other people, and confirm the facts before acting.",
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
        "headline": "Support returns in the task-based setting",
        "focusDomain": "relationships",
        "body": "Support strengthens this month even as a mild strain remains under the surface, and the group of themes shifts toward responsibility and shared work. It is a good stretch for aligning on roles and getting backing on a plan already in progress.",
        "action": "Sit down with the people sharing a task and write out who owns which part and by when.",
        "basisRefs": [
          "month.03.support",
          "month.03.friction",
          "month.03.groups",
          "month.03.groupsChanged",
          "month.03.vsPrev"
        ]
      },
      {
        "monthIndex": 4,
        "headline": "A turning point toward internal reset",
        "focusDomain": "overall",
        "body": "This is one of the year's pivot points: the earlier supportive current eases off and the theme turns inward toward reflection and adjustment. It is less a month for pushing outward and more one for steadying routines and reviewing what has been set in motion.",
        "action": "Pause new initiatives and spend the month tightening the plans already started.",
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
        "headline": "A heavy, inward stretch",
        "focusDomain": "overall",
        "body": "The pressure stays high, with the inward theme continuing and the energy feeling tied down rather than blocked. It is a month for careful, deliberate work done alone, where forcing quick results brings little return.",
        "action": "Work on one contained task to completion rather than juggling several moving pieces.",
        "basisRefs": [
          "month.05.support",
          "month.05.friction",
          "month.05.groups",
          "month.05.groupsChanged",
          "month.05.interactions"
        ]
      },
      {
        "monthIndex": 6,
        "headline": "The second pivot: energy begins to stir",
        "focusDomain": "career",
        "body": "Another turning point arrives as the inward phase loosens and collaborative energy returns alongside the reflective thread. The shift from the previous month is toward re-engaging with people and picking the work back up, though the pace is still moderate.",
        "action": "Reopen one plan that was paused and ask a colleague for fresh input on it.",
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
        "headline": "Self-expression takes the lead",
        "focusDomain": "career",
        "body": "The strongest supportive stretch of the year opens here, with self-expression and shared work both in play and little friction. Ideas turn into drafts and early versions more easily, and showing that work gathers useful reactions.",
        "action": "Take one idea to a first draft or prototype and show it before polishing it further.",
        "basisRefs": [
          "month.07.support",
          "month.07.groups",
          "month.07.groupsChanged",
          "month.07.vsPrev"
        ]
      },
      {
        "monthIndex": 8,
        "headline": "Momentum holds, though slightly tied down",
        "focusDomain": "career",
        "body": "The favorable support remains, but a faint binding enters, so the energy of the previous month carries on with less noise. It is still a good stretch for producing and sharing work, just with more care about following through on what has already been opened.",
        "action": "Finish and package one existing piece rather than starting a brand-new one.",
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
        "headline": "A peak of output wrapped in friction",
        "focusDomain": "career",
        "body": "The final pivot of the year brings the expressive, visible energy to a peak at the exact moment friction rises sharply. What is produced or shown now carries real force, but the surrounding strain makes scope, timing, and agreements the things most likely to break.",
        "action": "Show finished work and at the same time write down the scope and deadline before accepting any follow-up.",
        "basisRefs": [
          "month.09.support",
          "month.09.friction",
          "month.09.groups",
          "month.09.groupsChanged",
          "month.09.interactions",
          "change.pivotMonths"
        ]
      },
      {
        "monthIndex": 10,
        "headline": "The strain eases toward practical concerns",
        "focusDomain": "money",
        "body": "After the peak, the friction softens and the focus shifts toward output meeting practical, money-related matters. It is a stretch for turning finished work into agreed value and settling terms, with less of the noise of the previous month.",
        "action": "Confirm prices and delivery terms on work already done, and close the loose ends.",
        "basisRefs": [
          "month.10.support",
          "month.10.friction",
          "month.10.groups",
          "month.10.groupsChanged",
          "month.10.vsPrev"
        ]
      },
      {
        "monthIndex": 11,
        "headline": "Money comes back, and so does tension",
        "focusDomain": "money",
        "body": "The income-related thread returns but runs against a sharp rise in friction, making this a month to protect what is owed and manage costs rather than expand. Commitments made under pressure here are the ones most likely to cost more later.",
        "action": "Hold payment and scope terms firm, and avoid signing up for anything new while the strain is high.",
        "basisRefs": [
          "month.11.support",
          "month.11.friction",
          "month.11.groups",
          "month.11.groupsChanged",
          "month.11.interactions"
        ]
      },
      {
        "monthIndex": 12,
        "headline": "A closing month of high friction and shared strain",
        "focusDomain": "relationships",
        "body": "Support briefly returns but the clash and punishment currents stay strong, leaving the year's ending unsettled around coordination and shared plans. It is a month to consolidate and clarify rather than to add anything or force a clean resolution.",
        "action": "Write down agreements with others in one shared place, and resist last-minute new commitments.",
        "basisRefs": [
          "month.12.support",
          "month.12.friction",
          "month.12.groups",
          "month.12.groupsChanged",
          "month.12.interactions"
        ]
      }
    ]
  },
  "closing": {
    "items": [
      {
        "title": "Show your work before it is perfect",
        "body": "Turn one idea into a draft or prototype and gather reactions early rather than polishing in private.",
        "sourceKeys": [
          "career",
          "overview"
        ]
      },
      {
        "title": "Fix scope and price before starting",
        "body": "Write the deliverable, the cost, and the delivery date together before committing to new work, especially in the busy final months.",
        "sourceKeys": [
          "money",
          "months"
        ]
      },
      {
        "title": "Slow the pace in the strained final stretch",
        "body": "During the pressurized later months, restate expectations out loud and avoid quick decisions on new connections or commitments.",
        "sourceKeys": [
          "relationships",
          "romance"
        ]
      }
    ]
  }
}
```

### consult.first

- 스키마: 통과 · 글자 체계: ok · 6.4s · in 4949 (cache 0) · out 544

```json
{
  "title": "Whether starting a business suits me",
  "bubbles": [
    "Starting a business can suit you, but the right question now is not whether you can run one — it is which structure you run and what you verify before committing money. The chart shows a strongly self-supported, friend-heavy makeup. That points to someone who can hold a direction, work steadily, and keep a team or project together through her own effort. What it lacks is a natural outward channel: the element that lets ideas and effort flow out as products, sales, or visible output is the one useful for this chart, and it is modestly placed. So the work of reaching customers, refining what you sell, and getting feedback must be built deliberately — it will not happen on its own just because you open the doors.",
    "That means the practical test is demand, not persistence. If the business is something you already do, have paying interest in, or can pilot cheaply, proceeding on a small scale fits your strengths. If it is a new concept with fixed rent, inventory, or staff before any customer exists, checking real interest first is the safer move. The biggest risk in this chart is less about effort and more about acting on confidence within a circle of like-minded support, where everyone agrees but no outside buyer has yet said yes.",
    "A first step that matches this profile: pick one narrow offer and test it before scaling — take pre-orders, run a small batch, or land a first client on your own terms. Keep the decision structure clear from day one: who owns what, who makes final calls, and where the break-even point is. If you can tell me what kind of business it is and whether you have any confirmed demand or a fixed cost already lined up, I can say which part to pressure-test first."
  ],
  "basis": [
    {
      "criterionId": "strong-day-master",
      "claim": "A strongly self-supported chart suggests the person can hold direction and sustain effort, but does not by itself guarantee market demand."
    },
    {
      "criterionId": "useful-god-metal-output",
      "claim": "Output is the useful channel and is modestly placed, so reaching customers and producing visible results must be built deliberately."
    }
  ],
  "crisis": false,
  "asksUser": true
}
```

## zh

### report.overview

- 스키마: 통과 · 글자 체계: ok · 5.4s · in 2679 (cache 0) · out 420

```json
{
  "headline": "表面随和好商量，内里却有一把不轻易让人改变的标准",
  "summary": "天生性子踏实，跟人相处不费劲，也乐意配合别人，所以容易给人随和的印象。可这份随和不是没主见，只是懒得在小事上争，心里其实一直有自己的节奏和尺度。因为身边同类的力量很足，属于越被推着走、越会站稳脚跟的那一类。碰到真正在乎的事，往往不声不响就按自己的方式走到最后。",
  "traits": [
    {
      "title": "心里有尺",
      "body": "先看自己认不认，再听别人怎么讲。所以不容易被几句话带走，偶尔也显得有点犟。",
      "basis": "比肩立在日干身旁，给自己这边加了分量，所以不会轻易往外让。"
    },
    {
      "title": "不声不响地坚持",
      "body": "不挂在嘴上，也很少先声夺人，但认定的事会一步步做下去。别人回头看才发现，原来一直没松手。",
      "basis": "劫财在时柱成势，日干又厚实，所以守得住自己那口气。"
    },
    {
      "title": "踏实里有主意",
      "body": "说话做事都不飘，喜欢先把脚下的地踩稳。可稳当不等于没想法，只是想法爱藏在家里，不大张旗鼓。",
      "basis": "土气厚而身强，加上日干本身就落在同类的土上，所以坐得住、耐得住。"
    },
    {
      "title": "靠行动说话",
      "body": "嘴上不多解释，喜欢用做完的事来证明。定了目标就闷头推进，也不太需要别人一路看着。",
      "basis": "伤官从年支透出，能把自己这股沉实劲往外化成实际的产出。"
    }
  ]
}
```

### report.strengths

- 스키마: 통과 · 글자 체계: ok · 3.2s · in 1843 (cache 0) · out 205

```json
[
  {
    "title": "天生有一副踏实可靠的性子",
    "body": "性格里自带一种稳稳落地、不轻易摇摆的底气，身边的人往往觉得把事情交过来比较放心。"
  },
  {
    "title": "答应下来的事会一路跟到底",
    "body": "不属于那种开头热闹、后面散掉的人，反而容易在别人松懈的时候继续往前推，直到收好尾。"
  },
  {
    "title": "遇到波动时不容易乱了阵脚",
    "body": "面对变化和压力，往往能先站住自己，再一步步理出头绪，是那种越忙越能显出力道的人。"
  },
  {
    "title": "习惯靠实际付出让人信服",
    "body": "不爱空谈，更多是用做出来的结果说话，时间一长，就容易在团体里攒下扎实的口碑。"
  }
]
```

### report.decisions

- 스키마: 통과 · 글자 체계: ok · 2.8s · in 2307 (cache 1152) · out 211

```json
{
  "deciding": "遇事不太靠东问西问来找答案，心里先有一个稳当的底，按自己觉得踏实的方向定。信息够了就动手，不会为了求全一直拖着。",
  "venturing": "不会一次把全部家当都押上，而是先放一个输了也不影响日子的份量，走得通再慢慢加。把最坏的情况先想清楚，能兜住才往前走。",
  "unsure": "拿不准的时候会把事情先做一点看看反应，边做边修正，而不是光在脑子里转圈。身边有靠得住的人分担，心就定得更快。",
  "afterDeciding": "既然认准了，后来有人给别的说法也不太会回头，照原路推进。偶尔听听意见，但真要改方向，得是自己亲眼看出原来的路走不通了。"
}
```

### match.verdict

- 스키마: 통과 · 글자 체계: ok · 2.8s · in 3090 (cache 0) · out 160

```json
{
  "headline": "一个是稳稳扎根的人，一个是谨慎收紧的人，见面时节奏自然错开",
  "summary": "这组合里，一方天生性子踏实、习惯把事情握在手里慢慢推进，另一方则心思细、容易把外面的压力看得很重，行动前会多想几步。好处是彼此能在不同的地方为对方补位，一个提供踏实的支撑，一个帮忙把边界和风险想清楚。需要留意的，是两人有心照不宣的速度差，一方觉得该定了，另一方还在反复斟酌，容易在表达方式上打转，而不是事情本身不合。"
}
```

### flow.v2

- 스키마: 통과 · 글자 체계: ok · 29.7s · in 14398 (cache 0) · out 3265

```json
{
  "overview": {
    "headline": "宜守不宜追，把手上事做扎实的一年",
    "body": "这一年最值得花力气的地方，是把已经拥有的事做得更稳，而不是急着抢跑。身强遇比劫，投入容易显得热闹，收尾却更需要耐性，所以宁可少开新头，也要把选定的一件事推进到底。印星带来的帮助偏向学习与沉淀，适合补基础、改细节、理清流程。整体不是大起大落的年份，更像在晃动里稳住自己的节奏，把多余的目标减下来。",
    "basisRefs": [
      "annual.stemGroup",
      "annual.branchGroup",
      "natal.strength",
      "cycle.daeun",
      "annual.support"
    ]
  },
  "career": {
    "headline": "靠梳理与交付已有成果来站稳的一年",
    "opportunity": "把完成的工作整理成方案、说明思路、接受评价，这几类事会比较顺手。比起到处找新角色，更适合把熟悉的事做得更准、更可重复，并在已有的任务里改进小毛病。",
    "caution": "展示成果与接下后续追加请求是两件事。财星、官星明显的时候容易被临时要求牵着走，范围越铺越大，原本的交付就会受拖累。",
    "action": "要开始新任务前，先把这次要交出的那一件成果和范围写清楚。",
    "monthLinks": [
      {
        "monthIndex": 3,
        "note": "有利于把想法交付成正式成果的月份，适合集中完成既定任务。"
      },
      {
        "monthIndex": 5,
        "note": "节奏被压住的月份，宜放慢消化，不宜强行推进新计划。"
      }
    ],
    "basisRefs": [
      "annual.stemGroup",
      "month.03.groups",
      "month.05.support",
      "month.01.groups",
      "natal.yongsin"
    ]
  },
  "money": {
    "headline": "把支出与来钱机会分开看的一年",
    "opportunity": "财星出现的月份会有一些可争取的进账线索，但这些线索往往和额外的支出、人情或临时支出交叠，需要先看清楚再行动。精力放在整理收支项目和提前预留缓冲，比追逐大额进项更实际。",
    "caution": "财星强的月份大多伴随晃动与拉扯，容易因为赶着成交或撑场面而多花。切忌用后续可能到手的钱，去填当下的开支。",
    "action": "每次有大额往来前，把费用项和到账时间点列成一张清单。",
    "monthLinks": [
      {
        "monthIndex": 11,
        "note": "财星突出但晃动大的月份，宜核对开支、避免一时冲动成交。"
      },
      {
        "monthIndex": 12,
        "note": "来钱线索与支出压力并存，适合做收尾结算并留出余量。"
      }
    ],
    "basisRefs": [
      "month.11.groups",
      "month.12.groups",
      "month.02.interactions",
      "annual.support",
      "natal.elements"
    ]
  },
  "romance": {
    "headline": "相处时把话说慢一点，更容易看清对方",
    "opportunity": "在新的认识场景里，比劫与食伤较旺的时候容易放得开，聊得来、话题多，适合先建立轻松的交流，不必急着定义关系。",
    "caution": "话多而环境又晃动时，容易因一句话或节奏太快而误读彼此。财星明显的月份外部干扰多，会让人更难静下来经营好一次相处。",
    "action": "每次接触后，先给自己留一段冷静时间，再决定下一步的距离。",
    "monthLinks": [
      {
        "monthIndex": 7,
        "note": "适合轻松认识、多交流的月份，保持开放但不必急着确认关系。"
      },
      {
        "monthIndex": 9,
        "note": "波动较大的月份，情绪话易出口，宜放慢表达、少做承诺。"
      }
    ],
    "basisRefs": [
      "month.07.groups",
      "month.09.interactions",
      "month.10.interactions",
      "annual.friction"
    ]
  },
  "relationships": {
    "headline": "少接几句传话，能省下很多不必要的消耗",
    "opportunity": "当别人带着具体需求来找你时，明确说清自己能帮到什么程度，这种清楚的分寸反而能让关系更好用、更长久。适合在协作或互助中把角色讲明白。",
    "caution": "冲刑害较密的月份，人际容易夹缠不清，多线应承或被频繁催促最耗神。界限一模糊，后续解释的成本就会很高。",
    "action": "答应之前先复述一遍对方的期待，确认自己能做到的范围。",
    "monthLinks": [
      {
        "monthIndex": 2,
        "note": "人际拉扯较多的月份，宜先厘清对方意图再回应。"
      },
      {
        "monthIndex": 12,
        "note": "结束前的月份易有误会，重要沟通尽量留下文字记录。"
      }
    ],
    "basisRefs": [
      "month.02.interactions",
      "month.09.interactions",
      "month.12.interactions",
      "month.03.interactions"
    ]
  },
  "months": {
    "lead": "上半年重在守住交付与消化，中段转入敢想敢做但有摩擦的时期，接近年底时来钱线索与支出、人际拉扯会混在一起出现。",
    "items": [
      {
        "monthIndex": 1,
        "headline": "先理清单，再谈推进",
        "focusDomain": "overall",
        "body": "年初节奏相对平静，适合把这一年要做的事先排好先后。财星与官星并存，手头任务会混着人情与责任，先把范围分清楚，后面才不会乱。",
        "action": "把这一年的目标列出来，标出哪几件可以缓一缓。",
        "basisRefs": [
          "month.01.support",
          "month.01.friction",
          "month.01.groups"
        ]
      },
      {
        "monthIndex": 2,
        "headline": "话多事杂，先把界线说清",
        "focusDomain": "relationships",
        "body": "这个月人际拉扯变多，多方内容或多人要求容易夹缠在一起。工作与关系上的应承都要先确认清楚，避免越界后被追加。",
        "action": "重要往来先问清对方的具体期限与交付物。",
        "basisRefs": [
          "month.02.interactions",
          "month.02.vsPrev",
          "month.02.groups"
        ]
      },
      {
        "monthIndex": 3,
        "headline": "适合把想法交付成成果",
        "focusDomain": "career",
        "body": "比起前两个月，方向更稳一些，适合把已经准备好的东西交出去。官星与比劫出现，成绩会被看见，同时也可能有人来借力，记得守住自己的核心范围。",
        "action": "集中完成一件有交付价值的事，而不是同时铺开。",
        "basisRefs": [
          "month.03.groups",
          "month.03.support",
          "month.03.vsPrev"
        ]
      },
      {
        "monthIndex": 4,
        "headline": "节奏转慢，先消化再前进",
        "focusDomain": "career",
        "body": "从上一个月的推进转入被压着的状态，事情会显得更磨人。官星印星并存，适合整理、补缺和学习，不宜强行催进度。",
        "action": "把进度慢下来的事记下来，找出真正卡住的那一处。",
        "basisRefs": [
          "month.04.groups",
          "month.04.support",
          "month.04.vsPrev"
        ]
      },
      {
        "monthIndex": 5,
        "headline": "最需要耐心的一段",
        "focusDomain": "overall",
        "body": "这个月明显压在原地，容易觉得使不上劲。合多而印星独现，适合静下来读书、复习或把制度流程理顺，不适合开新战线。",
        "action": "给自己安排一件能安静做完的小任务，保持手感。",
        "basisRefs": [
          "month.05.support",
          "month.05.friction",
          "month.05.interactions"
        ]
      },
      {
        "monthIndex": 6,
        "headline": "从压抑里松一口气，但别太冒进",
        "focusDomain": "career",
        "body": "支撑比上一个月回稳，也比之前多了些动作空间，适合把积压的事重新捡起来。印星与比劫同现，容易想得多也说得急，先做后说更稳。",
        "action": "挑一件拖了最久的事先动起来，不要同时接新的。",
        "basisRefs": [
          "month.06.support",
          "month.06.groups",
          "month.06.vsPrev"
        ]
      },
      {
        "monthIndex": 7,
        "headline": "敢想敢做，话语也更有力",
        "focusDomain": "romance",
        "body": "这是全年里比较放得开的一段，比劫与食伤让表达和点子都来得快，适合展示自己、提出想法。只是话说得快，也容易让人下不了台，注意分寸。",
        "action": "把想说的话先在心里过一遍，再对外表达。",
        "basisRefs": [
          "month.07.support",
          "month.07.groups",
          "month.07.vsPrev"
        ]
      },
      {
        "monthIndex": 8,
        "headline": "行动还在，但容易绑住手脚",
        "focusDomain": "overall",
        "body": "支撑依然不错，但各方面互相牵绊，事情容易卡在协调上。食伤比劫仍旺，适合继续做新尝试，但不要指望一步到位。",
        "action": "先完成一个小版本，再根据反馈决定下一步。",
        "basisRefs": [
          "month.08.support",
          "month.08.friction",
          "month.08.interactions"
        ]
      },
      {
        "monthIndex": 9,
        "headline": "波动最多，情绪和进度都易乱",
        "focusDomain": "overall",
        "body": "这个月冲刑破害密集，虽然撑得住，但外界的拉扯很重，容易因为一句话或一个误会把事闹大。适合收缩范围，少做决定、少放话。",
        "action": "重要的事先延后，非必要的话不急着说出口。",
        "basisRefs": [
          "month.09.interactions",
          "month.09.friction",
          "month.09.vsPrev"
        ]
      },
      {
        "monthIndex": 10,
        "headline": "震动略缓，来钱线索抬头",
        "focusDomain": "money",
        "body": "波动比上个月小一点，食伤与财星出现，适合把想法变成可执行的方案，也有一点进账线索。只是人际上仍有怨气纠葛，别急着成交。",
        "action": "把方案和报价都做出来，但先不急着敲定。",
        "basisRefs": [
          "month.10.groups",
          "month.10.interactions",
          "month.10.vsPrev"
        ]
      },
      {
        "monthIndex": 11,
        "headline": "财星独现，支出要先看清楚",
        "focusDomain": "money",
        "body": "这个月财星突出，来钱的可能与花钱的压力同时放大，且外部拉扯依旧不小。最容易因为一时冲动或多撑场面而超支。",
        "action": "大额往来先列清单，逐笔确认再决定。",
        "basisRefs": [
          "month.11.groups",
          "month.11.interactions",
          "month.11.vsPrev"
        ]
      },
      {
        "monthIndex": 12,
        "headline": "收尾时最怕夹缠的账",
        "focusDomain": "money",
        "body": "比劫与财星并在，来钱的线索和分钱的拉扯会一起出现。年底适合做结算和清理，把每一笔往来都理清，别让旧账带到明年。",
        "action": "把今年的收支和人情报表整理一遍，留出缓冲。",
        "basisRefs": [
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
        "title": "把范围写清楚再动手",
        "body": "这年最值得做的是把要交付的那一件事和边界讲明白，减掉多余目标。",
        "sourceKeys": [
          "career",
          "overview"
        ]
      },
      {
        "title": "收支分开列成清单",
        "body": "遇到财星明显或人情往来多的月份，先列费用项和到账时间，再决定是否成交。",
        "sourceKeys": [
          "money",
          "months"
        ]
      },
      {
        "title": "波动大的时候少放话",
        "body": "在冲刑害密的月份把表达放慢、把决定延后，先记录再回应。",
        "sourceKeys": [
          "relationships",
          "months"
        ]
      }
    ]
  }
}
```

### consult.first

- 스키마: 통과 · 글자 체계: ok · 4.6s · in 4937 (cache 0) · out 401

```json
{
  "title": "创业方向与准备",
  "bubbles": [
    "更适合由自己定方向、自己做主的经营方式，而不是一开始就做大投入或依赖外部资金。你的盘中同辈、竞合的能量很重，意味着你遇事愿意自己扛、愿意亲力亲为，这种风格在需要快速推进、能自己说了算的小生意里会比较顺。",
    "风险在于容易把摊子铺得太大，或同时做几件事而都被卡住。所以创业前先想清楚：是否有能养活自己的现金流、产品或服务有没有人愿意先付费试用。用神在食伤（金），也就是输出、表达、手艺、作品这一路，比单纯靠人脉分销更对路。",
    "建议先以小的方式试：先接一两个真实的订单或客户，验证需求和收款，再决定是否全职投入。如果只是凭一股想自己干的劲头，投入容易在没验证之前就花出去。"
  ],
  "basis": [
    {
      "criterionId": "8f1c905d-7ab5-4f28-a0de-48933e25bf0d",
      "claim": "比劫多、身强，适合自己定方向、亲力亲为的创业方式。"
    },
    {
      "criterionId": "b1e0d091-1265-43ea-bc38-b32b59742df5",
      "claim": "用神金（食伤）指向输出、手艺、作品类的生意更适合。"
    }
  ],
  "crisis": false,
  "asksUser": false
}
```
