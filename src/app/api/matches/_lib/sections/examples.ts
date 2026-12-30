import type { Locale } from "@/i18n/locales";

/**
 * 궁합 섹션의 톤 예시, 네 언어(스펙 §3.3 — 결정 B). 레지스트리의 `example: EXAMPLES.<key>` 가
 * 가리킨다. 규칙은 리포트(saju/_lib/sections/examples.ts)와 같다: JSON · 숫자 없음 · ja·en·zh 에
 * 한글 없음 · 그 언어 스키마 통과(배열 최소 개수를 채운다) · 그 언어 독자의 장면으로 새로 쓴 글.
 * "나"/"상대" 라벨은 [사실] 블록의 라벨이라 ja·en·zh 예시도 자기 언어의 1인칭·상대 표현을 쓴다.
 */
const ex = (o: unknown): string => JSON.stringify(o);

export const EXAMPLES = {
  verdict: {
    ko: ex({
      headline: "속도가 다른 두 사람, 그래서 서로의 브레이크이자 엑셀",
      summary: "한쪽이 먼저 움직이고 다른 쪽이 뒤에서 정리하는 흐름이 자연스럽게 만들어져요. 급할 때는 이 차이가 답답하게 느껴지지만, 큰 결정 앞에서는 서로가 서로의 안전장치가 돼요.",
    }),
    ja: ex({
      headline: "速さの違うふたり、だからお互いのブレーキでありアクセル",
      summary: "一方が先に動き、もう一方が後ろで整える流れが自然にできます。急いでいるときはこの差がもどかしく感じられますが、大きな決断の前ではお互いがお互いの安全装置になります。",
    }),
    en: ex({
      headline: "Two different speeds, so each is the other's brake and accelerator",
      summary: "A pattern forms on its own: one moves first, the other tidies up behind. In a hurry the gap feels maddening, but in front of a big decision each becomes the other's safety catch.",
    }),
    zh: ex({
      headline: "节奏不同的两个人，所以互为刹车和油门",
      summary: "一个先动、另一个在后面收拾的模式会自然形成。着急的时候这种差别让人憋闷，但在大决定面前，彼此都是对方的保险。",
    }),
  },

  chemistry: {
    ko: ex({
      pull: [
        { title: "말하지 않아도 상황을 먼저 읽어 줘요", body: "설명을 길게 하지 않아도 통하는 순간이 자주 있어요." },
        { title: "한쪽이 멈추면 다른 쪽이 움직여요", body: "둘 다 지치는 날이 드물어서, 일이든 관계든 끊기지 않고 이어져요." },
      ],
      friction: [
        { title: "같은 침묵을 서로 다르게 읽어요", body: "한쪽은 배려로 두는 시간을, 다른 쪽은 거리를 두는 신호로 받아들여요." },
        { title: "결정의 속도가 달라요", body: "한쪽은 정해지면 바로 가고 싶고, 다른 쪽은 한 번 더 확인하고 싶어서 출발선에서 자주 엇갈려요." },
      ],
    }),
    ja: ex({
      pull: [
        { title: "言わなくても状況を先に読んでくれます", body: "長く説明しなくても通じる瞬間がよくあります。" },
        { title: "一方が止まると、もう一方が動きます", body: "ふたり同時に疲れる日が少ないので、仕事も関係も途切れずに続きます。" },
      ],
      friction: [
        { title: "同じ沈黙を違う意味に読みます", body: "一方は気遣いで置いた時間を、もう一方は距離を取る合図として受け取ります。" },
        { title: "決める速さが違います", body: "一方は決まったらすぐ行きたく、もう一方はもう一度確かめたいので、出発線でよくすれ違います。" },
      ],
    }),
    en: ex({
      pull: [
        { title: "Reads the situation before anything is said", body: "There are plenty of moments where things click without a long explanation." },
        { title: "When one stalls, the other moves", body: "Rarely are both running on empty on the same day, so work and the relationship keep going without a break." },
      ],
      friction: [
        { title: "The same silence gets read two ways", body: "One leaves a pause as a courtesy; the other takes it as a sign of pulling away." },
        { title: "Decisions move at different speeds", body: "One wants to go the moment it's settled, the other wants one more check, so they keep missing each other at the starting line." },
      ],
    }),
    zh: ex({
      pull: [
        { title: "不用说就能先读懂局面", body: "不用长篇解释也能心领神会的时刻很常见。" },
        { title: "一个停下，另一个就动", body: "两人同一天都没电的情况很少，所以事情和关系都不会断。" },
      ],
      friction: [
        { title: "同一段沉默读出两种意思", body: "一个是出于体贴留出的时间，另一个却当成拉开距离的信号。" },
        { title: "做决定的速度不一样", body: "一个定了就想马上走，另一个还想再确认一遍，所以常常在起跑线上错开。" },
      ],
    }),
  },

  closeness: {
    ko: ex([
      { label: "설명을 요구받지 않을 때", body: "묻지 않고 기다려 주는 시간이 길수록 먼저 입을 여는 쪽이에요. 재촉이 들어오면 오히려 말문이 닫혀요." },
      { label: "같은 일을 나란히 할 때", body: "마주 앉아 이야기하는 것보다 같은 일을 옆에서 함께 하는 시간이 거리를 더 빨리 줄여요." },
    ]),
    ja: ex([
      { label: "説明を求められないとき", body: "聞かずに待ってくれる時間が長いほど、自分から口を開くほうです。急かされると、かえって口が閉じます。" },
      { label: "同じことを並んでするとき", body: "向かい合って話すより、同じ作業を隣でいっしょにする時間のほうが、距離を早く縮めます。" },
    ]),
    en: ex([
      { label: "When no explanation is demanded", body: "The longer the other person waits without asking, the sooner the talking starts. Being pressed has the opposite effect: the door closes." },
      { label: "When doing the same thing side by side", body: "Working on something together, shoulder to shoulder, closes the distance faster than any face-to-face conversation." },
    ]),
    zh: ex([
      { label: "不被要求解释的时候", body: "对方不问、愿意等的时间越长，越会先开口。一催，反而把话憋回去。" },
      { label: "并排做同一件事的时候", body: "比起面对面谈话，肩并肩做同一件事的时间更能拉近距离。" },
    ]),
  },

  bond: {
    ko: ex({
      toMe: "내가 미뤄 두던 결정을 대신 꺼내 놓는 사람이에요. 편하지만은 않은 자리라, 만나고 나면 생각이 정리되는 대신 조금 지치기도 해요.",
      toYou: "이 사람에게는 마음 놓고 속도를 늦출 수 있는 자리예요. 밖에서 팽팽하게 서 있던 힘을 여기서만 내려놓는 편이에요.",
      changeInMe: "이 사람과 오래 지낼수록 내 기준을 더 분명하게 세우게 되는 쪽으로 작용해요. 미루던 말을 그때그때 꺼내는 연습이 되기도 해요.",
      changeInYou: "상대는 혼자 감당하던 것을 조금씩 나누는 법을 익히게 되기 쉬워요.",
      changeBetween: "처음의 팽팽함이 옅어지는 대신, 서로 확인하지 않아도 되는 영역이 조금씩 넓어지는 방향으로 흘러요.",
    }),
    ja: ex({
      toMe: "わたしが先送りにしていた決断を代わりに持ち出してくれる人です。楽なだけの相手ではないので、会ったあとは考えが整うぶん少し疲れもします。",
      toYou: "この人にとっては、安心して速度を落とせる場所です。外では張りつめている肩の力が、ここでだけ抜けます。",
      changeInMe: "この人と長くいるほど、自分の基準をよりはっきり立てる方向に働きます。先送りにしていた言葉をその場で口にする練習にもなります。",
      changeInYou: "相手はひとりで抱えていたものを少しずつ分ける術を身につけやすくなります。",
      changeBetween: "最初の張りつめた感じは薄れる代わりに、お互い確かめなくてもいい領域が少しずつ広がっていく流れです。",
    }),
    en: ex({
      toMe: "This is the person who drags out the decision I kept putting off. Not an entirely comfortable seat: after we meet, my head is clearer but I'm a little worn down too.",
      toYou: "For them, this is the one place where it's safe to slow down. The guard kept up everywhere else comes down only here.",
      changeInMe: "The longer this goes on, the more clearly my own standards get drawn. It doubles as practice at saying the postponed thing in the moment.",
      changeInYou: "The other person tends to learn, bit by bit, how to share what used to be carried alone.",
      changeBetween: "The early tautness fades, and in its place the area where neither has to check with the other quietly widens.",
    }),
    zh: ex({
      toMe: "是那个替我把一直拖着的决定摆到桌面上的人。这个位置不完全舒服，见过之后思路理顺了，却也有点累。",
      toYou: "对对方来说，这里是可以放心放慢速度的地方。在外面绷着的那股劲，只在这里才卸下来。",
      changeInMe: "和这个人相处越久，越会把自己的标准立得更清楚。也顺带练出了把拖着的话当场说出来的习惯。",
      changeInYou: "对方容易慢慢学会，把原本一个人扛的东西分一些出去。",
      changeBetween: "最初的紧绷感会淡下去，取而代之的是彼此不用确认也没事的领域一点点变宽。",
    }),
  },

  together: {
    ko: ex({
      now: [
        { label: "약속을 정할 때", body: "한쪽이 먼저 날짜를 꺼내고 다른 쪽이 조정하는 흐름이 반복돼요. 정하는 사람이 늘 같아지면 정하는 쪽이 먼저 지쳐요." },
        { label: "같이 쉴 때", body: "한쪽은 함께 있어도 각자 할 일을 하는 편이 편하고, 다른 쪽은 같은 것을 같이 보고 싶어 해요. 둘 다 맞는 방식이라 미리 말해 두면 서운함이 안 생겨요." },
      ],
      later: [
        { label: "자연스럽게 굳어지는 역할", body: "챙기는 자리와 따라가는 자리가 굳어지기 쉬워요. 굳어진 뒤에는 바꾸자는 말 자체가 큰 이야기처럼 느껴질 수 있어요." },
        { label: "말하지 않아도 되는 영역", body: "확인 없이 넘어가도 되는 일이 늘어나요. 편해지는 만큼 꼭 확인해야 할 것까지 넘겨 버리는 날이 생기기 쉬워요." },
      ],
    }),
    ja: ex({
      now: [
        { label: "予定を決めるとき", body: "一方が先に日取りを出し、もう一方が合わせる流れが繰り返されます。決める側がいつも同じになると、決める側が先に疲れます。" },
        { label: "いっしょに休むとき", body: "一方はそばにいても各々のことをするほうが楽で、もう一方は同じものをいっしょに見たがります。どちらも正しいやり方なので、先に言っておくとすれ違いになりません。" },
      ],
      later: [
        { label: "自然に固まっていく役割", body: "面倒を見る側と付いていく側が固まりやすいです。固まったあとでは、変えようという一言そのものが大ごとに感じられることがあります。" },
        { label: "言わなくてもいい領域", body: "確かめずに通せることが増えていきます。楽になるぶん、確かめるべきことまで流してしまう日が出やすくなります。" },
      ],
    }),
    en: ex({
      now: [
        { label: "Making plans", body: "One floats a date, the other adjusts, over and over. When the one who decides is always the same person, that person wears out first." },
        { label: "Resting together", body: "One is happiest side by side but doing separate things; the other wants to watch the same thing together. Both are fine, and saying so up front keeps the hurt feelings away." },
      ],
      later: [
        { label: "Roles that quietly set", body: "The caretaker seat and the follower seat tend to harden. Once set, even suggesting a swap can feel like a big conversation." },
        { label: "What no longer needs saying", body: "More and more gets waved through without a check. That ease is real, and so is the day something that did need checking slips through with it." },
      ],
    }),
    zh: ex({
      now: [
        { label: "约时间的时候", body: "一个先提日子、另一个来调整的情形反复出现。定的人总是同一个，先累的也是定的那个。" },
        { label: "一起休息的时候", body: "一个觉得待在一起但各做各的更自在，另一个想一起看同一样东西。两种都没错，提前说好就不会有委屈。" },
      ],
      later: [
        { label: "慢慢固定下来的角色", body: "照顾的位置和跟随的位置容易固定。固定之后，连\"换一换\"这句话本身都像一件大事。" },
        { label: "不用说也行的领域", body: "不用确认就能过去的事越来越多。轻松是真的，但也难免有一天，连该确认的事也跟着放过去了。" },
      ],
    }),
  },

  conflict: {
    ko: ex({
      triggers: [
        { label: "한쪽이 바빠질 때", body: "연락의 간격이 벌어지면 서로 다른 결론을 냅니다. 한쪽은 지금은 그럴 때라 넘기고, 다른 쪽은 멀어지는 신호로 읽기 쉬워요." },
        { label: "결정을 미룬 채 시간이 흐를 때", body: "한쪽은 기다려 주는 것이고 다른 쪽은 답을 피하는 것이라, 같은 시간이 서로 다른 뜻으로 쌓여요." },
      ],
      onset: "한쪽은 그 자리에서 짚고 넘어가려 하고, 다른 쪽은 일단 말을 줄이는 쪽으로 물러서요.",
      escalation: "목소리가 커지는 대신 대화가 짧아지는 형태로 커져요. 물러선 쪽은 정리할 시간을 벌고 있는데, 짚으려던 쪽에는 무시로 읽혀요.",
      recovery: "먼저 말을 꺼내는 쪽이 늘 같은 사람이 되기 쉬워요. 사과보다 무엇이 서운했는지를 한 문장으로 옮겨 주는 편이 빠르게 풀려요.",
      blindSpot: "한쪽은 이야기를 끝낸 시점에 상황이 정리됐다고 보는데, 다른 쪽은 감정이 가라앉는 데 시간이 더 걸려요.",
    }),
    ja: ex({
      triggers: [
        { label: "一方が忙しくなったとき", body: "連絡の間隔が開くと、お互い別の結論を出します。一方は今はそういう時期だと流し、もう一方は離れていく合図と読みやすいです。" },
        { label: "決断を先送りにしたまま時間が経つとき", body: "一方は待ってあげているつもりで、もう一方は答えを避けられているつもりなので、同じ時間が別々の意味で積み上がります。" },
      ],
      onset: "一方はその場で触れて片づけようとし、もう一方はとりあえず口数を減らす方へ引きます。",
      escalation: "声が大きくなる代わりに、会話が短くなる形で広がります。引いた側は整える時間を稼いでいるのに、触れたかった側には無視と読まれます。",
      recovery: "先に口を開くのがいつも同じ人になりやすいです。謝るより、何が寂しかったのかを一文にして渡すほうが早くほどけます。",
      blindSpot: "一方は話を終えた時点で片づいたと見ますが、もう一方は気持ちが静まるのにもう少し時間がかかります。",
    }),
    en: ex({
      triggers: [
        { label: "When one of them gets busy", body: "As the gaps between messages widen, each draws a different conclusion. One shrugs it off as just a busy stretch; the other reads it as drifting apart." },
        { label: "When a decision sits unmade", body: "One thinks they're being patient, the other thinks they're being dodged, so the same stretch of time piles up with two different meanings." },
      ],
      onset: "One wants to name it on the spot and move on; the other pulls back and says less for a while.",
      escalation: "It grows not as raised voices but as shorter conversations. The one who pulled back is buying time to sort things out; to the one who wanted to talk, it reads as being ignored.",
      recovery: "The one who speaks first tends to always be the same person. A single sentence about what actually stung untangles things faster than an apology does.",
      blindSpot: "One considers it settled the moment the conversation ends; the other needs more time before the feeling actually settles.",
    }),
    zh: ex({
      triggers: [
        { label: "一方变忙的时候", body: "联系的间隔一拉长，两个人就会得出不同的结论。一个觉得现在就是这种时候、过去就好，另一个容易理解成在疏远。" },
        { label: "决定一直拖着的时候", body: "一个觉得自己是在等，另一个觉得自己是被躲着，同一段时间攒下的是两种意思。" },
      ],
      onset: "一个想当场点破、翻过去，另一个先退一步，少说话。",
      escalation: "不是嗓门变大，而是对话变短。退的那一方在争取整理的时间，想点破的那一方却觉得被无视。",
      recovery: "先开口的人容易总是同一个。比起道歉，把到底是哪里委屈了用一句话说出来，解得更快。",
      blindSpot: "一方觉得话说完就算结束了，另一方的情绪却还要再过一阵才能平下来。",
    }),
  },

  advice: {
    ko: ex({
      items: [
        { title: "결정을 미룰 때는 미룬다고 말해 두기", body: "침묵이 거절로 읽히는 걸 막아 줘요. 기다리는 쪽의 짐작이 관계를 깎는 자리라서요." },
        { title: "역할을 가끔 바꿔 보기", body: "늘 챙기는 쪽과 늘 따라가는 쪽이 굳기 전에 한 번씩 자리를 바꿔 보세요. 굳은 뒤에 바꾸는 건 훨씬 큰 이야기가 돼요." },
      ],
      first: "서로의 속도가 다르다는 걸 탓하지 말고, 언제까지 답을 줄지만 정해 보세요. 기다리는 쪽이 훨씬 편해져요.",
    }),
    ja: ex({
      items: [
        { title: "先送りにするなら、先送りすると言っておく", body: "沈黙が断りと読まれるのを防げます。待つ側の憶測こそが関係をすり減らすからです。" },
        { title: "役割をときどき入れ替えてみる", body: "いつも面倒を見る側と、いつも付いていく側が固まる前に、ときどき立場を入れ替えてみてください。固まってから替えるのはずっと大ごとになります。" },
      ],
      first: "速さが違うことを責めずに、いつまでに答えるかだけ決めてみてください。待つ側がずっと楽になります。",
    }),
    en: ex({
      items: [
        { title: "Say so when a decision is being postponed", body: "It stops silence from being read as refusal. The guessing on the waiting side is exactly where the relationship gets chipped away." },
        { title: "Trade roles now and then", body: "Before the caretaker and the follower harden into place, swap seats once in a while. Swapping after they've set becomes a much bigger conversation." },
      ],
      first: "Don't blame each other for moving at different speeds; just agree on when an answer will come. The waiting side gets far more comfortable.",
    }),
    zh: ex({
      items: [
        { title: "要拖就先说一声要拖", body: "能防止沉默被当成拒绝。等的那一方的猜测，正是消耗关系的地方。" },
        { title: "偶尔换一下角色", body: "在总是照顾的一方和总是跟随的一方固定下来之前，换几次位置试试。固定之后再换，就成了大事。" },
      ],
      first: "不要责怪彼此节奏不同，只约好什么时候给答复就行。等的那一方会轻松很多。",
    }),
  },
} satisfies Record<string, Record<Locale, string>>;
