import type { Locale } from "@/i18n/locales";

/**
 * 흐름(v1) 섹션의 톤 예시, 네 언어(스펙 §3.3 — 결정 B). 레지스트리의 `example: EXAMPLES.<key>` 가
 * 가리킨다. 규칙은 리포트와 같다: 연도·월·날짜 없음(달은 순번), ja·en·zh 에 한글 없음, 그 언어
 * 스키마 통과(items 는 정확히 셋, months 는 열두 달, keywords 는 넷), 시제 중립.
 * 흐름의 문체는 리포트와 같은 해요체 계열(ja です・ます, en 담담한 서술, zh 平实).
 */
const ex = (o: unknown): string => JSON.stringify(o);

const months = (lead: string, titles: string[], bodies: string[]): string =>
  ex({ lead, months: titles.map((title, i) => ({ monthIndex: i + 1, title, body: bodies[i] })) });

export const EXAMPLES = {
  overview: {
    ko: ex({
      title: "넓히기보다 내 것을 분명하게 만드는 해",
      body: "더 오래 이어지는 흐름 하나가 배경에 있지만, 이 해를 실제로 움직이는 건 지금 이 해 자체의 기운이에요. 이전에는 주변 상황을 살피는 일이 중요했다면, 지금은 살펴온 것 가운데 무엇을 남길지 정하는 쪽으로 무게가 옮겨가요. 밖으로 넓히려는 마음보다 안에서 다지려는 마음이 크게 움직이는 시기라, 새로운 관계나 기회보다 이미 손에 쥔 것에 눈이 가기 쉬워요. 무엇을 붙잡을지 고르는 과정에서 조급해질 수도 있지만, 천천히 추려낼수록 남는 것이 분명해져요. 새로 벌이기보다 이미 가진 것을 분명하게 만드는 편이 이 해의 흐름과 잘 맞아요.",
      keywords: ["정리", "선택", "연결", "지속"],
    }),
    ja: ex({
      title: "広げるより、自分のものをはっきりさせる年",
      body: "もっと長く続く流れが背景にはありますが、この年を実際に動かすのはこの年そのものの運気です。以前は周りの状況を見ることが大事だったなら、今は見てきたものの中から何を残すか決める方へ重心が移ります。外へ広げたい気持ちより内側で固めたい気持ちが大きく動く時期なので、新しい関係や機会より、すでに手の中にあるものに目が向きやすいです。何をつかむか選ぶ途中で焦ることもありますが、ゆっくり絞るほど残るものがはっきりしてきます。新しく始めるより、すでに持っているものをはっきりさせる方が、この年の流れに合います。",
      keywords: ["整理", "選択", "つながり", "継続"],
    }),
    en: ex({
      title: "A year for sharpening what is already yours, not widening the net",
      body: "A longer current runs in the background, but what actually moves this year is the year's own character. Where watching the surroundings mattered before, the weight now shifts to deciding what, of all that was observed, is worth keeping. The urge to consolidate inward runs stronger than the urge to expand outward, so the eye tends to land on what is already in hand rather than on new ties or openings. Choosing what to hold onto can bring some impatience, but the slower the sorting, the clearer what remains. Making the existing things definite suits this year's current better than starting anything new.",
      keywords: ["sorting", "choosing", "connection", "staying power"],
    }),
    zh: ex({
      title: "不求铺开，而是把自己的东西做扎实的一年",
      body: "背景里有一条更长的走势，但真正推动这一年的，是这一年本身的气息。以前重要的是观察周围的情况，现在重心转向在看过的东西里决定留下什么。往内收的心思比往外扩的心思动得更厉害，所以比起新关系、新机会，眼睛更容易落在已经握在手里的东西上。挑选留什么的过程中可能会急，但越慢慢筛，留下的越清楚。比起新开一摊，把已经有的东西做明确，更合这一年的节奏。",
      keywords: ["整理", "选择", "连接", "延续"],
    }),
  },

  rising: {
    ko: ex({
      lead: "결정을 미루지 않는 힘과 밖으로 꺼내는 힘이 함께 올라와요.",
      items: [
        { title: "생각을 행동으로 옮기는 힘", body: "평소에는 여러 가능성을 오래 살피는 편이지만, 이 해에는 어느 정도 판단이 서면 직접 움직여보려는 힘이 강해져요. 생각만 하던 것을 말이나 결과물로 보여주는 일도 조금 더 자연스러워져요." },
        { title: "사람과 연결해서 일을 키우는 힘", body: "혼자 끌고 가던 일에 다른 사람을 들이는 것이 덜 어색해지는 시기예요. 도움을 청하는 일이 부담이 아니라 방법으로 느껴지기 쉬워요." },
        { title: "오래 미뤄둔 것을 정리하는 힘", body: "미뤄둔 일을 꺼내 보는 마음이 평소보다 자주 올라와요. 크게 마음먹기보다 손에 잡히는 것부터 하나씩 끝내는 편이 흐름과 맞아요." },
      ],
    }),
    ja: ex({
      lead: "決断を先送りにしない力と、外へ出す力がいっしょに上がってきます。",
      items: [
        { title: "考えを行動に移す力", body: "ふだんは多くの可能性を長く見るほうですが、この年はある程度判断が立てば自分で動いてみようとする力が強まります。考えるだけだったことを言葉や成果物として見せることも、少し自然になります。" },
        { title: "人とつないで仕事を育てる力", body: "ひとりで引っ張ってきた仕事に他の人を入れることが、気まずくなくなる時期です。助けを求めることが負担ではなく方法として感じられやすいです。" },
        { title: "長く先送りにしたものを片づける力", body: "先送りにしていたことを取り出してみる気持ちが、ふだんより頻繁に湧きます。大きく構えるより、手に取れるものから一つずつ終える方が流れに合います。" },
      ],
    }),
    en: ex({
      lead: "Two things get stronger together: the resolve to stop putting off decisions, and the push to get things out in the open.",
      items: [
        { title: "Turning thought into action", body: "Usually many possibilities get weighed for a long time, but this year the pull to move once a judgment is roughly formed grows stronger. Showing what used to stay in the head, as words or finished work, also comes a little more naturally." },
        { title: "Growing the work through people", body: "Letting others into something that was always pulled alone feels less awkward now. Asking for help tends to register as a method rather than a burden." },
        { title: "Clearing what sat untouched for too long", body: "The urge to pick up long-shelved things comes around more often than usual. Finishing the manageable ones one at a time suits the year better than any grand resolution." },
      ],
    }),
    zh: ex({
      lead: "不再拖延决定的力气，和把东西拿出来示人的力气一起往上走。",
      items: [
        { title: "把想法变成行动的劲头", body: "平时习惯把各种可能性看很久，但这一年只要判断差不多成形，就想亲自动一动的劲头会变强。把只在脑子里的东西用话或成果拿出来，也会自然一些。" },
        { title: "借人把事做大的本事", body: "把别人请进一直独自拉着的事情里，没那么别扭了。开口求助更像一种办法，而不是负担。" },
        { title: "收拾旧事的劲头", body: "把搁着的事翻出来看看的念头比平时来得更勤。与其下大决心，不如从手边能抓住的开始，一件件做完，更合这股势头。" },
      ],
    }),
  },

  straining: {
    ko: ex({
      lead: "밖에서 들어오는 요구가 늘면서 무엇을 내려놓을지가 중요해지는 흐름이에요.",
      items: [
        { title: "선택지가 너무 많아질 때", body: "평소에는 고를 것이 있다는 게 반가운 편이지만, 이 해에는 선택지가 늘수록 결정이 늦어지기 쉬워요. 다 검토하려다 아무것도 시작하지 못하는 장면이 생길 수 있어요." },
        { title: "사람과 일이 동시에 몰릴 때", body: "평소에도 부탁을 잘 못 넘기는 편인데, 밖에서 들어오는 역할이 많아져 하나를 끝내기도 전에 다음 일을 붙잡게 될 수 있어요." },
        { title: "모든 것을 혼자 책임지려고 할 때", body: "맡은 일을 끝까지 끌고 가려는 마음이 강해지는 만큼, 나눌 수 있는 일까지 혼자 지고 가기 쉬워요. 어디까지가 내 몫인지 한 번 그어볼 만한 시기예요." },
      ],
    }),
    ja: ex({
      lead: "外から入ってくる要求が増え、何を下ろすかが大事になる流れです。",
      items: [
        { title: "選択肢が多すぎるとき", body: "ふだんは選べるものがあるのを歓迎するほうですが、この年は選択肢が増えるほど決断が遅れがちです。全部検討しようとして何も始められない場面が出るかもしれません。" },
        { title: "人と仕事が同時に押し寄せるとき", body: "ふだんから頼みを断れないほうなのに、外から入る役割が増えて、一つ終える前に次を抱えてしまうことがあります。" },
        { title: "すべてをひとりで背負おうとするとき", body: "引き受けたことを最後までやり遂げたい気持ちが強まるぶん、分けられる仕事までひとりで背負いがちです。どこまでが自分の分か、一度線を引いてみる時期です。" },
      ],
    }),
    en: ex({
      lead: "As demands from outside multiply, knowing what to put down becomes the point of the year.",
      items: [
        { title: "When the options pile up", body: "Having something to choose from is usually welcome, but this year more options tend to mean slower decisions. Trying to review everything can end with nothing started." },
        { title: "When people and work land at once", body: "Requests were never easy to turn down, and now with more roles arriving from outside, the next thing tends to get grabbed before the current one is finished." },
        { title: "When everything becomes a solo responsibility", body: "The resolve to carry a task all the way grows, and so does the habit of carrying what could have been shared. A good year to draw the line of what is actually one's own share." },
      ],
    }),
    zh: ex({
      lead: "外面进来的要求变多，决定放下什么变得重要起来。",
      items: [
        { title: "选项太多的时候", body: "平时有得选是件高兴的事，但这一年选项越多，决定越容易拖。想全部都看一遍，结果可能一件都没开始。" },
        { title: "人和事同时压过来的时候", body: "平时就不太会推掉别人的请托，现在外面进来的角色更多，容易一件还没收尾就抓住下一件。" },
        { title: "什么都想自己扛的时候", body: "把接下的事做到底的心越强，就越容易把能分出去的事也自己扛着。这一年值得划一下，哪里才是自己的那份。" },
      ],
    }),
  },

  work: {
    ko: ex({
      lead: "벌이기보다 고르는 일이 중요해지는 흐름이에요.",
      body: "평소에는 하던 것을 다듬는 쪽이 편했다면, 이 해에는 다른 길을 검토하려는 마음이 강해지기 쉬워요. 다만 지금의 답답함에서 벗어나고 싶은 것인지, 실제로 더 원하는 방향이 생긴 것인지는 구분해서 보는 게 좋아요. 새로 시작하는 것보다 이미 손에 있는 것 가운데 무엇을 키울지 고르는 쪽에 힘이 실려요. 혼자 끌고 가기보다 이미 아는 사람과 엮어서 움직일 때 속도가 붙기 쉬운 시기예요. 무엇을 고를지 망설여진다면, 끝냈을 때 남는 것이 무엇인지를 기준으로 두면 덜 흔들려요.",
    }),
    ja: ex({
      lead: "広げるより、選ぶことが大事になる流れです。",
      body: "ふだんはやってきたことを磨く方が楽だったなら、この年は別の道を検討したい気持ちが強まりやすいです。ただ、今の息苦しさから抜けたいだけなのか、本当により望む方向が生まれたのかは分けて見るのがよいです。新しく始めるより、すでに手にあるものの中から何を育てるか選ぶ方に追い風が吹きます。ひとりで引っ張るより、すでに知っている人と組んで動くときに速度が出やすい時期です。何を選ぶか迷うなら、終えたときに何が残るかを基準にすると揺れにくいです。",
    }),
    en: ex({
      lead: "Choosing matters more than launching this year.",
      body: "Where refining what already existed used to feel most comfortable, this year the pull to examine other paths grows strong. It helps, though, to separate wanting out of the present frustration from having actually found a direction that is wanted more. The energy goes to picking which of the things already in hand deserves to grow, rather than to starting fresh. Speed tends to come when moving together with people already known instead of pulling alone. When torn over what to pick, asking what will be left once it is finished makes the choice steadier.",
    }),
    zh: ex({
      lead: "比起铺开，挑选变得更重要的一年。",
      body: "平时更习惯把手上的事打磨好，这一年却容易起考虑别的路的念头。不过要分清，是想摆脱眼下的憋闷，还是真的有了更想要的方向。力气更多落在从已经在手里的东西里挑哪一个来培养，而不是重新开始。比起一个人拉着走，和已经认识的人搭起来做，更容易提速。要是拿不定挑什么，就以做完之后能留下什么为准，会少一些摇摆。",
    }),
  },

  relating: {
    ko: ex({
      lead: "사람에게 쓰는 에너지가 늘어나는 흐름이에요.",
      body: "평소에도 상대를 먼저 살피는 편인데, 이 해에는 밖에서 들어오는 부탁과 역할이 많아지면서 그 성향이 더 강하게 작동하기 쉬워요. 아는 사람이 늘어나는 쪽보다, 이미 있는 관계가 한 겹 더 가까워지는 쪽에 무게가 실려요. 다만 한꺼번에 여러 사람을 챙기려다 정작 가까운 관계에 쓸 힘이 남지 않는 장면이 생길 수 있어요. 서운함이 쌓였을 때 곧장 말하기보다 혼자 정리하려는 버릇이 나오기 쉬운 시기라, 짧게라도 말로 꺼내 두는 편이 나아요. 혼자 감당하기보다 이미 가진 관계에 기대는 쪽이 이 해의 흐름과 잘 맞아요.",
    }),
    ja: ex({
      lead: "人に使うエネルギーが増える流れです。",
      body: "ふだんから相手を先に見るほうですが、この年は外から入る頼みや役割が増え、その性分がより強く働きやすいです。知り合いが増える方より、すでにある関係が一段深まる方に重心があります。ただ、いっぺんに何人も気にかけようとして、肝心の近い関係に使う力が残らない場面が出るかもしれません。寂しさが溜まったときすぐ言うより、ひとりで整えようとする癖が出やすい時期なので、短くでも言葉にしておく方がよいです。ひとりで抱えるより、すでにある関係に頼る方がこの年の流れに合います。",
    }),
    en: ex({
      lead: "More energy flows toward people this year.",
      body: "Looking after others first was always the habit, and with more requests and roles arriving from outside, that tendency works harder now. The emphasis is on existing relationships growing a step closer rather than on the circle getting bigger. The risk is trying to look after several people at once and having nothing left for the ones who are actually close. When resentment builds, the habit of sorting it out alone instead of speaking tends to surface, so even a short word said aloud is better. Leaning on the relationships already in place suits this year's current more than carrying things alone.",
    }),
    zh: ex({
      lead: "花在人身上的精力变多的一年。",
      body: "平时就习惯先照顾对方，这一年外面进来的请托和角色变多，这个性子会更用力地运转。重心不在认识的人变多，而在已有的关系再近一层。不过，一下子想照顾好几个人，结果可能没给真正亲近的人留够力气。委屈攒起来的时候，容易不说出来而是自己消化，这一年哪怕短短一句，也最好说出来。比起一个人扛，靠已经有的关系，更合这一年的节奏。",
    }),
  },

  money: {
    ko: ex({
      lead: "크게 늘리는 것보다 이미 가진 것을 제대로 쓰는 것이 중요한 흐름이에요.",
      body: "평소에는 계획한 만큼 쓰는 편이지만, 이 해에는 사람과 자리에 얽힌 지출이 늘기 쉬워요. 기회가 들어왔을 때 크기부터 보게 되는 마음이 강해지는데, 감당할 수 있는 범위를 먼저 정해 두면 덜 흔들려요. 불안해서 서둘러 결정하는 소비가 있는지 한 번 살펴볼 만한 시기예요. 새 수입원을 만드는 것보다 이미 들어오는 것을 안정적으로 만드는 쪽에 힘이 실려요. 현실적인 책임이 늘어나는 만큼, 무엇을 줄일지 정하는 일이 무엇을 더할지 정하는 일보다 먼저예요.",
    }),
    ja: ex({
      lead: "大きく増やすより、すでにあるものをきちんと使うことが大事な流れです。",
      body: "ふだんは計画した分だけ使うほうですが、この年は人や付き合いに絡む出費が増えやすいです。機会が来たとき大きさから見てしまう気持ちが強まるので、背負える範囲を先に決めておくと揺れにくいです。不安から急いで決める買い物がないか、一度見てみる時期です。新しい収入源を作るより、すでに入ってくるものを安定させる方に追い風が吹きます。現実の責任が増えるぶん、何を減らすか決めることが、何を足すか決めることより先です。",
    }),
    en: ex({
      lead: "Using what is already there well matters more than growing it big this year.",
      body: "Spending usually stays within plan, but this year outlays tied to people and social obligations tend to climb. When an opportunity appears the eye goes to its size first, so settling the affordable range beforehand keeps things steady. A good time to check for purchases made in a hurry out of unease. The energy favors making the income that already arrives dependable over building a new source. As real responsibilities grow, deciding what to cut comes before deciding what to add.",
    }),
    zh: ex({
      lead: "比起做大，把已经有的用好更重要的一年。",
      body: "平时花钱按计划来，这一年跟人情和场面相关的开销容易变多。机会来了先看大小的心会变强，先定好能承受的范围，就不容易晃。值得查一查有没有因为不安而匆忙决定的消费。力气更多落在把已经进来的收入做稳，而不是开新的进项。现实责任增加的同时，先决定减掉什么，再决定添上什么。",
    }),
  },

  months: {
    ko: months(
      "안으로 다지던 힘이 차례로 밖으로, 다시 여럿에게로 옮겨가다가 끝에는 추리는 쪽으로 정리되는 한 해예요.",
      ["방향을 잡는 달", "다지는 흐름이 이어지는 달", "안에서 밖으로 나서는 달", "관계가 넓어지는 달", "속도가 붙는 달", "짐이 함께 늘어나는 달", "곁에 사람을 불러들이는 달", "되짚어보는 달", "다시 힘을 모으는 달", "가져갈 것과 놓을 것을 가리는 달", "남길 것을 정리하는 달", "한 해를 마무리하는 달"],
      [
        "당장 무언가를 벌이기보다 무엇을 계속 가져가고 무엇을 내려놓을지 정리하는 데 마음이 쏠려요. 지금 정하는 기준이 앞으로 몇 달의 움직임을 받치는 뼈대가 돼요.",
        "앞선 흐름에서 크게 벗어나지 않고 정리하던 결을 그대로 이어가는 달이에요. 무언가를 새로 벌이기보다 정한 방향을 한 번 더 다져두는 편이 다음 흐름에 도움이 돼요.",
        "머릿속에서 그리던 것을 실제로 꺼내 보이고 싶은 마음이 강해지는 시기예요. 다 여물지 않았어도 사람들 앞에 일단 내놓아보는 장면이 잦아지고, 먼저 말을 거는 쪽이 되어보는 경험도 늘어요.",
        "새로 마주치는 사람과 자리가 늘면서 나누는 대화도 함께 늘어나요. 낯선 자리라도 가볍게 응해보는 편이 앞서 열어둔 흐름을 이어가는 데 도움이 돼요.",
        "벌여둔 일들이 손에 익으면서 진행이 눈에 띄게 빨라져요. 여러 일을 한꺼번에 끌고 가느라 정작 중요한 것을 놓치지 않도록 살펴야 해요.",
        "손댄 일이 늘어난 만큼 혼자 감당해야 할 몫도 같이 불어나요. 새로 벌이기보다 지금 쥔 것을 감당할 여유가 남았는지 먼저 확인해볼 시기예요.",
        "혼자 붙잡고 있던 일을 옆 사람에게 슬쩍 건네보는 장면이 늘어나요. 부탁하는 말이 평소보다 쉽게 나오고, 나누고 나서야 오히려 숨통이 트인다는 걸 느끼게 돼요.",
        "바쁘게 벌여온 일들을 잠시 멈춰 되짚어보고 싶은 마음이 올라와요. 무엇이 잘 맞았고 무엇이 헛돌았는지 가려보는 편이 다음 흐름에 도움이 돼요.",
        "앞서 되짚어본 것을 바탕으로 다시 움직일 힘이 모여요. 전부를 되살리기보다 남길 만한 것부터 다시 손대는 편이 자연스러워요.",
        "벌여둔 일들 가운데 계속 가져갈 것과 정리할 것을 가려보는 장면이 잦아져요. 새로 손을 대기보다 이미 가진 것들 사이에서 추릴 거리부터 찾게 되고, 정리하고 나면 오히려 손이 가벼워지는 걸 느껴요.",
        "앞서 가리기 시작한 흐름이 그대로 이어지면서 무엇을 끝까지 가져갈지가 더 분명해져요. 손에 남은 것에 힘을 모으는 편이 흐름과 맞아요.",
        "쌓아온 것을 정리하고 다음을 준비하는 힘이 커져요. 새로 벌이기보다 남길 것을 확실히 매듭짓는 데 무게를 두면 좋아요.",
      ],
    ),
    ja: months(
      "内側で固めていた力が順に外へ、次に多くの人へと移っていき、終わりには絞る方へ整っていく一年です。",
      ["方向を決める月", "固める流れが続く月", "内から外へ出る月", "関係が広がる月", "勢いに乗る月", "負担も増える月", "そばに人を呼び込む月", "振り返る月", "また力を集める月", "持っていくものと手放すものを分ける月", "残すものを整える月", "一年を締める月"],
      [
        "今すぐ何かを始めるより、何を持ち続け何を下ろすかを整えることに気持ちが向きます。ここで決める基準が、これから数か月の動きを支える骨組みになります。",
        "前の流れから大きく外れず、整えていた筋をそのまま続ける月です。新しく始めるより、決めた方向をもう一度固めておく方が次の流れに役立ちます。",
        "頭の中で描いていたものを実際に出して見せたい気持ちが強まる時期です。熟していなくても人前にひとまず出してみる場面が増え、自分から声をかける側になる経験も増えます。",
        "新しく出会う人や場が増え、交わす会話も増えます。慣れない場でも軽く応じてみる方が、先に開いた流れをつなぐのに役立ちます。",
        "手を付けたことが手になじみ、進みが目に見えて速くなります。いくつも同時に抱えているうちに肝心なものを落とさないよう、注意が必要です。",
        "手を付けたことが増えたぶん、ひとりで背負う分も膨らみます。新しく始めるより、今つかんでいるものを背負う余裕が残っているか先に確かめる時期です。",
        "ひとりで抱えていたことを隣の人にそっと渡してみる場面が増えます。頼む言葉がふだんより出やすく、分けてみてはじめて息がつけることに気づきます。",
        "忙しく広げてきたことを少し止めて振り返りたい気持ちが湧いてきます。何が合い、何が空回りしたかを分けてみる方が次の流れに役立ちます。",
        "振り返ったことを土台に、また動く力が集まります。全部を立て直すより、残す価値のあるものから手を付け直す方が自然です。",
        "広げてきたことの中で、持ち続けるものと片づけるものを分ける場面が増えます。新しく手を出すより、持っているものの中で絞る対象を探すようになり、片づけるとかえって手が軽くなるのを感じます。",
        "分け始めた流れがそのまま続き、何を最後まで持っていくかがよりはっきりします。手に残ったものに力を集める方が流れに合います。",
        "積み上げてきたものを整え、次に備える力が大きくなります。新しく始めるより、残すものにきちんと区切りをつけることに重点を置くとよいでしょう。",
      ],
    ),
    en: months(
      "A year in which the energy that was consolidating inward moves outward, then toward many people, and finally settles into sorting.",
      ["Setting a direction", "The consolidating continues", "Stepping from inside to outside", "The circle widens", "Picking up speed", "The load grows too", "Drawing people alongside", "Looking back", "Gathering strength again", "Sorting what stays from what goes", "Settling what remains", "Closing the year"],
      [
        "Rather than launching anything right away, attention goes to sorting what to keep carrying and what to set down. The standard set here becomes the frame that holds up the next few months of movement.",
        "A month that stays close to the previous current and continues the sorting. Firming up the chosen direction once more helps the next phase more than starting anything new.",
        "The wish to bring what was pictured in the head out into the open grows strong. Half-ripe things get shown to people anyway, and being the one who speaks first happens more often.",
        "New people and new rooms multiply, and so does the conversation. Responding lightly even in unfamiliar settings helps carry forward the current opened earlier.",
        "Work already under way starts to feel familiar, and progress visibly speeds up. With several things in motion at once, it takes care not to drop the one that matters.",
        "As the number of things touched grows, so does the share carried alone. A time to check whether there is room left to carry what is already held before adding more.",
        "Handing off something long carried alone happens more often. Asking comes easier than usual, and the relief only shows up once the load is shared.",
        "The urge grows to pause and look back over everything that got started in such a rush. Sorting what worked from what went nowhere sets up the next phase.",
        "Strength to move again gathers on top of what was reviewed. Picking up only what is worth keeping feels more natural than reviving all of it.",
        "More and more often, the task is sorting what to keep from what to wrap up. The focus is on trimming what is already in hand, and the load feels lighter once that is done.",
        "The sorting that began continues, and what to carry to the end becomes clearer. Gathering strength around what remains in hand suits the current.",
        "The strength to settle what was built and prepare for what is next grows. Tying off what will remain, rather than starting anything new, is where the weight belongs.",
      ],
    ),
    zh: months(
      "往内收拢的力气依次转向外面，再转向更多的人，最后落到筛选和整理上的一年。",
      ["定方向的一个月", "继续夯实的一个月", "从内走向外的一个月", "关系变宽的一个月", "提速的一个月", "担子也变重的一个月", "把人叫到身边的一个月", "回头看的一个月", "重新聚力的一个月", "分清去留的一个月", "整理要留下的一个月", "收尾的一个月"],
      [
        "不急着开始什么，心思放在理清要继续带着什么、要放下什么。现在定下的标准，是撑住接下来几个月行动的骨架。",
        "不太偏离前一段的节奏，是接着做整理的一个月。比起新开一摊，把定下的方向再夯实一次，对下一段更有帮助。",
        "想把脑子里画的东西真正拿出来给人看的念头变强。哪怕还不成熟也先摆到人前的场面变多，自己先开口搭话的经历也增加。",
        "新遇到的人和场合变多，交谈也跟着变多。即便是不熟的场合也轻松地应一应，有助于接住前面打开的局面。",
        "铺开的事上手了，进度明显变快。好几件事一起拉着走，要留神别把真正重要的那件漏掉。",
        "动手的事变多，一个人要扛的份也跟着涨。比起再开新的，先确认手里的还扛不扛得住。",
        "把一直独自抓着的事悄悄递给旁边的人的场面变多。开口请托比平时容易，分出去之后才发现反而松了口气。",
        "想停下来回头看看一路忙着铺开的事。分清哪些合适、哪些空转，对下一段有帮助。",
        "在回头看过的基础上，重新动起来的力气聚拢。比起全部复活，先从值得留的那些重新下手更自然。",
        "在铺开的事里分清继续带走的和要收掉的场面变多。不再新开，而是在已有的里面找要筛掉的，整理完反而手上轻了。",
        "分拣的势头还在继续，什么要带到最后更清楚了。把力气聚到手里剩下的东西上，合这一年的节奏。",
        "整理积累下来的东西、为下一步做准备的力量变大。比起新开一摊，把要留下的扎扎实实收好更合适。",
      ],
    ),
  },

  closing: {
    ko: ex({
      lead: "이 해를 지나는 동안 무엇을 하지 않을지 정하는 것이 중요해요.",
      items: [
        { title: "모든 기회를 잡으려고 하지 않기", body: "밖에서 들어오는 일이 많아질수록 무엇을 하지 않을지 정하는 것이 더 중요해져요. 이번 주에 들어온 요청 하나를 골라 정중히 미뤄보세요." },
        { title: "도움을 받는 것도 하나의 선택으로 보기", body: "혼자 끝내는 것이 더 빠르게 느껴져도, 나눌 수 있는 일을 하나 정해 넘겨보세요. 넘긴 만큼 남는 힘이 더 중요한 데 쓰여요." },
        { title: "생각보다 작은 단위로 먼저 움직여보기", body: "크게 마음먹을수록 시작이 늦어지기 쉬워요. 지금 하려는 일에서 한 시간 안에 끝나는 조각을 하나 떼어내 먼저 해보세요." },
      ],
      closing: "더 많이 하는 것보다 무엇을 계속할지 고르는 것이 중요한 해예요.",
    }),
    ja: ex({
      lead: "この年を過ごすあいだ、何をしないかを決めることが大事です。",
      items: [
        { title: "すべての機会をつかもうとしない", body: "外から入る仕事が増えるほど、何をしないかを決めることが大事になります。今週入った依頼を一つ選んで、丁重に後回しにしてみてください。" },
        { title: "助けを受けることも一つの選択と見る", body: "ひとりで終える方が速く感じても、分けられる仕事を一つ決めて渡してみてください。渡したぶん残る力が、より大事なところに使われます。" },
        { title: "思うより小さな単位で先に動いてみる", body: "大きく構えるほど始まりが遅れがちです。今やろうとしていることから、一時間で終わるかけらを一つ切り出して先にやってみてください。" },
      ],
      closing: "もっと多くやるより、何を続けるか選ぶことが大事な年です。",
    }),
    en: ex({
      lead: "Through this year, deciding what not to do is what matters.",
      items: [
        { title: "Stop trying to catch every opportunity", body: "The more that arrives from outside, the more deciding what to leave alone matters. Pick one request that came in this week and politely push it back." },
        { title: "Treat accepting help as a choice in its own right", body: "Even when finishing alone feels faster, choose one task that could be shared and hand it over. The strength saved goes where it matters more." },
        { title: "Start with a smaller piece than feels natural", body: "The bigger the resolve, the later the start tends to be. Cut a piece that fits within an hour out of whatever is on the table and do that first." },
      ],
      closing: "A year where choosing what to keep doing matters more than doing more.",
    }),
    zh: ex({
      lead: "走过这一年，重要的是决定什么不做。",
      items: [
        { title: "别想抓住所有机会", body: "外面进来的事越多，决定什么不做就越重要。从这周进来的请托里挑一件，客气地往后推一推。" },
        { title: "把接受帮助也当成一种选择", body: "就算觉得自己做完更快，也挑一件能分出去的事交出去。省下的力气，会用在更重要的地方。" },
        { title: "先从比想象更小的单位动起来", body: "决心下得越大，开始越容易拖。从眼下要做的事里切出一块一小时内能完成的，先做了。" },
      ],
      closing: "比起做得更多，挑选要继续做什么才是这一年的重点。",
    }),
  },
} satisfies Record<string, Record<Locale, string>>;
