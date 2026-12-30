import type { Locale } from "@/i18n/locales";

/**
 * 섹션별 톤 예시, 네 언어(스펙 §3.3 — 결정 B).
 *
 * 레지스트리(registry.ts)의 `example: EXAMPLES.<key>` 가 이 표를 가리킨다. 한 섹션의 네 벌을
 * 나란히 두려고 따로 뺐다 — 레지스트리 안에 네 언어를 인라인하면 지시문이 예시에 묻힌다.
 *
 * 규칙(registry.test.ts 가 네 언어 전부에 건다):
 *  - JSON 이고, 숫자가 없고(연도·나이·개수 — 예시는 규칙보다 세다), ja·en·zh 에 한글이 없고,
 *    **그 언어의 스키마를 통과한다** — 배열 섹션은 최소 개수를 채운다(예시는 모양의 본보기다).
 *  - 번역이 아니라 **그 언어 독자의 생활 장면**으로 새로 쓴 글이다. 한국 직장 문화의 비유를
 *    옮기지 않는다. 사주 용어는 `basis` 에서만, 그 언어 사전 표기로.
 *  - 제목(trait.title·playbook.title)은 ko·ja 스무 자, zh 열네 자, en 서른여섯 자 안(TITLE_SCALE).
 *  - environment·wealth 의 emphasis 는 summary 안에 글자 그대로 들어 있어야 한다(화면이 부분 문자열로 찾는다).
 */
const ex = (o: unknown): string => JSON.stringify(o);

export const EXAMPLES = {
  overview: {
    ko: ex({
      headline: "겉으로는 차분하지만, 자신만의 기준과 승부욕이 강한 사람",
      summary: "사람들과 잘 어울리지만, 혼자 생각을 정리하는 시간이 꼭 필요한 타입이에요.",
      traits: [
        { title: "신중한 관찰자", body: "상황을 먼저 파악한 뒤 움직여요. 말보다 판단이 앞서는 이유예요.", basis: "일간 갑목이 인월의 단단한 뿌리 위에 서 있어서 그래요." },
        { title: "조용한 승부욕", body: "드러내지 않지만 한번 겨루기로 마음먹으면 끝까지 가요. 티 내지 않고 준비하는 쪽이에요.", basis: "편관이 월지에서 일간을 압박하면서도 받쳐 줘서 그래요." },
        { title: "혼자 정리하는 시간", body: "사람들 속에 있다가도 혼자 생각을 정리할 시간이 꼭 필요해요. 그 시간이 없으면 결정이 흐려져요.", basis: "인성이 일간을 감싸 안으로 모으는 힘이 커서 그래요." },
        { title: "기준이 선 사람", body: "남의 평가보다 자기 기준을 먼저 봐요. 그래서 흔들림이 적지만 고집으로 보일 때도 있어요.", basis: "비견이 일간 곁에 서서 자기 쪽 무게를 더해 줘서 그래요." },
      ],
    }),
    ja: ex({
      headline: "表向きは穏やかでも、自分の基準と負けん気をしっかり持つ人",
      summary: "人付き合いは苦にならないのに、ひとりで考えをまとめる時間がどうしても必要なタイプです。",
      traits: [
        { title: "慎重な観察者", body: "まず状況をつかんでから動きます。言葉より判断が先に立つのはそのためです。", basis: "日干の甲木が寅月のしっかりした根の上に立っているからです。" },
        { title: "静かな負けん気", body: "表には出しませんが、競うと決めたら最後までやります。目立たずに準備を重ねるタイプです。", basis: "偏官が月支から日干を押しつつ支えてもいるからです。" },
        { title: "ひとりで整える時間", body: "人の中にいても、ひとりで考えを整える時間が欠かせません。それがないと判断がぼやけます。", basis: "印星が日干を包み、内へ集める力が強いからです。" },
        { title: "基準が立っている人", body: "他人の評価より自分の基準を先に見ます。だから揺れにくい反面、頑固に見えることもあります。", basis: "比肩が日干の隣に立ち、自分側の重みを足しているからです。" },
      ],
    }),
    en: ex({
      headline: "Calm on the surface, with a stubborn inner standard and a quiet competitive streak",
      summary: "Mixes easily with people, yet needs real time alone to sort out what was heard before deciding anything.",
      traits: [
        { title: "Careful observer", body: "Reads the room first and moves second. Judgment tends to arrive before words do.", basis: "The Day Master, Wood, stands on firm roots in a Wood month." },
        { title: "Quiet competitor", body: "Doesn't announce it, but once a contest is on, sees it through. Prepares out of sight rather than talking it up.", basis: "Seven Killings in the Month Branch presses on the Day Master while also propping it up." },
        { title: "Needs solo time", body: "Can be in a crowd all day and still need an hour alone to put thoughts in order. Skip that hour and decisions go blurry.", basis: "Resource stars wrap the Day Master and pull energy inward." },
        { title: "Runs on an inner standard", body: "Measures against a private yardstick before anyone else's opinion. Steady because of it, and occasionally mistaken for stubborn.", basis: "A Friend star beside the Day Master adds weight to its own side." },
      ],
    }),
    zh: ex({
      headline: "表面沉稳，内里却有自己的标准和不服输的劲",
      summary: "跟人相处不费力，但一定要有独自整理思路的时间，否则做不了决定。",
      traits: [
        { title: "谨慎的观察者", body: "先把局面看清再动。判断往往比话先到，就是这个原因。", basis: "日干甲木立在寅月扎实的根上。" },
        { title: "安静的不服输", body: "不挂在脸上，但一旦决定较劲就会走到底。属于不声不响先把准备做足的人。", basis: "七杀从月支既压着日干，也撑着日干。" },
        { title: "需要独处整理", body: "在人群里待一天，也还得留一段独处时间把想法理顺。少了这段时间，判断就会发虚。", basis: "印星把日干包住，往里收的力量大。" },
        { title: "心里有尺", body: "先看自己的标准，再看别人的评价。所以不容易摇，但偶尔显得固执。", basis: "比肩立在日干身旁，给自己这边加了分量。" },
      ],
    }),
  },

  outerVsInner: {
    ko: ex({
      outward: "침착하고 단단한 사람. 감정 기복이 적고, 맡은 일은 조용히 끝까지 해내는 믿음직한 인상을 줘요.",
      inner: "관계와 선택을 오래 고민하는 편. 결정 전에 수많은 경우의 수를 혼자 돌려보느라, 겉보다 속이 훨씬 바빠요.",
    }),
    ja: ex({
      outward: "落ち着いていて頼れる人。感情の波が小さく、引き受けたことは静かに最後までやり切る印象を与えます。",
      inner: "人との距離や選択を長く悩むほうです。決める前に頭の中で何通りも試しているので、見た目よりずっと中は忙しいです。",
    }),
    en: ex({
      outward: "Comes across as steady and reliable: few visible mood swings, and whatever was taken on gets quietly finished.",
      inner: "Turns relationships and choices over for a long time. Before a decision, dozens of what-ifs run in private, so the inside is far busier than the outside suggests.",
    }),
    zh: ex({
      outward: "给人的印象是沉稳可靠：情绪起伏小，接下的事会安安静静做到最后。",
      inner: "对关系和选择会反复琢磨。做决定之前，脑子里已经把各种可能都过了一遍，所以里面比外面忙得多。",
    }),
  },

  strengths: {
    ko: ex([
      { title: "복잡한 상황의 핵심을 빠르게 파악해요", body: "회의가 산으로 갈 때 '그래서 결정할 건 이거죠'라고 정리하는 쪽이에요." },
      { title: "한번 맡은 일은 조용히 끝까지 해내요", body: "티 내지 않고 꾸준히 밀어 가서, 주변이 알아챌 때쯤엔 이미 마무리돼 있어요." },
    ]),
    ja: ex([
      { title: "込み入った状況の芯をすばやくつかみます", body: "打ち合わせが脱線したとき「つまり決めるのはここですね」とまとめる側です。" },
      { title: "引き受けたことは静かにやり切ります", body: "大げさにせず淡々と進めるので、周りが気づく頃にはもう形になっています。" },
    ]),
    en: ex([
      { title: "Finds the heart of a tangled situation fast", body: "When a meeting drifts, this is the voice that says 'so the actual decision is this one' and gets everyone back on track." },
      { title: "Finishes what was taken on, without fanfare", body: "Keeps pushing quietly and steadily; by the time anyone notices, the thing is already done." },
    ]),
    zh: ex([
      { title: "能很快抓住复杂局面的核心", body: "开会跑题的时候，是那个说出\"所以真正要定的是这件事\"的人。" },
      { title: "接下的事会安静地做完", body: "不声张，稳稳往前推，等旁人察觉时，事情已经收尾了。" },
    ]),
  },

  cautions: {
    ko: ex({
      items: [
        "충분히 잘하고 있어도 스스로 만족하지 못할 수 있어요. 기준이 늘 자기 자신이라, 남의 인정이 와도 잘 안 쌓여요.",
        "생각이 다 정리될 때까지 말을 아끼는 편이라, 상대는 무슨 생각인지 몰라 답답해할 수 있어요.",
      ],
      tip: "완벽하게 정리된 뒤 말하려 하기보다, 생각이 절반쯤 정리됐을 때 먼저 표현해 보세요. 관계도 일도 훨씬 가벼워져요.",
    }),
    ja: ex({
      items: [
        "十分うまくやっていても、自分では満足できないことがあります。物差しがいつも自分なので、周りの評価が届いても積み上がりにくいのです。",
        "考えがまとまるまで口を開かないほうなので、相手には何を考えているのか分からず、もどかしく感じさせることがあります。",
      ],
      tip: "完全に整ってから話そうとせず、半分まとまったところで先に口に出してみてください。人付き合いも仕事もずっと軽くなります。",
    }),
    en: ex({
      items: [
        "Can be doing perfectly well and still feel short of the mark. The yardstick is always internal, so praise from outside doesn't really accumulate.",
        "Tends to hold words back until the thinking is finished, which leaves others guessing and sometimes frustrated.",
      ],
      tip: "Try speaking when a thought is half-formed instead of fully polished. Both work and relationships get lighter for it.",
    }),
    zh: ex({
      items: [
        "明明做得已经够好，自己却未必满意。尺子一直在自己手里，别人的认可来了也不容易攒下来。",
        "想法没理顺之前不太开口，对方猜不到在想什么，有时会觉得憋闷。",
      ],
      tip: "别等完全想清楚再说，想到一半就先说出来试试。工作和关系都会轻松不少。",
    }),
  },

  emotion: {
    ko: ex([
      { label: "스트레스가 쌓이는 상황", body: "내 뜻대로 할 수 없는 상황이 계속될 때. 특히 결정권 없이 책임만 지는 구조에서 크게 소모돼요." },
      { label: "회복하는 방식", body: "사람을 만나 푸는 쪽보다 혼자 조용히 정리하는 쪽이에요. 하루쯤 연락을 끊고 나면 다시 평소로 돌아와요." },
    ]),
    ja: ex([
      { label: "ストレスが溜まる場面", body: "自分の思うように動けない状態が続くとき。とくに決める権限はないのに責任だけ負う立場で、大きく消耗します。" },
      { label: "立ち直り方", body: "人と会って発散するより、ひとりで静かに整えるタイプです。一日ほど連絡を絶つと、いつもの調子に戻ります。" },
    ]),
    en: ex([
      { label: "Where stress builds", body: "Any stretch where things can't be steered. Being accountable without any say in the decision is the fastest drain of all." },
      { label: "How recovery happens", body: "Not by venting over drinks but by going quiet. A day off the phone, and the usual footing comes back." },
    ]),
    zh: ex([
      { label: "压力积累的场面", body: "事情一直不能照自己的想法走的时候。尤其是没有决定权却要担责任的位置，消耗特别大。" },
      { label: "恢复的方式", body: "不是找人倾诉，而是一个人安静地理一理。断联一天左右，就能回到平时的状态。" },
    ]),
  },

  decisions: {
    ko: ex({
      deciding: "바로 답을 내기보다 주변 상황과 다른 사람의 반응을 충분히 살펴본 뒤 움직이는 편이에요. 선택지가 많아질수록 생각하는 시간이 길어져요.",
      venturing: "한 번에 크게 걸기보다 잃어도 괜찮은 만큼만 먼저 걸어 보는 쪽이에요. 그게 되는 걸 확인한 뒤에야 거는 몫을 늘려요.",
      unsure: "혼자 생각을 반복하기보다 믿을 만한 사람에게 의견을 구했을 때 결정이 빨라지는 편이에요. 이야기를 나누다 보면 머릿속이 정리되면서 방향이 잡혀요.",
      afterDeciding: "주변에서 다른 이야기가 나오더라도 충분히 고민해서 내린 결정이라면 자기 방식대로 밀고 가려는 힘이 있어요. 이미 정리한 생각을 다시 원점으로 되돌리는 걸 좋아하지 않아요.",
    }),
    ja: ex({
      deciding: "すぐ答えを出すより、周りの状況や人の反応を十分に見てから動くほうです。選択肢が増えるほど考える時間が長くなります。",
      venturing: "一度に大きく賭けるより、失っても構わない分だけ先に試します。それが通ると分かってから、賭ける分を増やします。",
      unsure: "ひとりで考えを繰り返すより、信頼できる人に意見を聞いたほうが決断が早まります。話しているうちに頭が整い、方向が見えてきます。",
      afterDeciding: "周りから別の意見が出ても、十分に悩んで決めたことなら自分のやり方で押し通す力があります。いちど整えた考えを白紙に戻すのは好みません。",
    }),
    en: ex({
      deciding: "Rather than answering on the spot, watches how things and people are moving first. The more options on the table, the longer the thinking takes.",
      venturing: "Prefers to stake only what could be lost without regret, see whether it works, and raise the stake afterward. One big all-in bet is not the style.",
      unsure: "Decisions come faster after talking it through with someone trusted than after another night of turning it over alone. Saying it out loud is what clears the head.",
      afterDeciding: "Once a choice has been properly weighed, outside second opinions don't move it much. Going back to square one on something already settled is genuinely unwelcome.",
    }),
    zh: ex({
      deciding: "不急着给答案，先把周围的情况和别人的反应看够了再动。选项越多，想的时间就越长。",
      venturing: "不会一把押大，而是先押一个输了也不心疼的数，确认走得通之后再加码。",
      unsure: "一个人反复想不如找个信得过的人聊聊，决定反而快。边说边理，方向就出来了。",
      afterDeciding: "认真想过才做的决定，旁人再说什么也不太会动摇，会按自己的方式推下去。已经理顺的想法，不喜欢再推回原点。",
    }),
  },

  workStyle: {
    ko: ex({
      starting: "무엇을 만들지 그림이 서야 손이 움직이는 편이에요. 목표가 흐릿하면 시작 자체를 미루게 돼요.",
      progressing: "몰아쳐서 끝내기보다 매일 조금씩 쌓아 올리는 쪽이에요. 전체 구조를 먼저 잡고 세부는 나중에 채워요.",
      collaborating: "먼저 나서기보다 사이를 맞추는 자리가 편해요. 의견이 갈리면 각자 원하는 바를 정리해 보여주는 방식으로 풀어요.",
      troubled: "우선 상황을 다시 확인하고 원인을 좁혀요. 급하게 손대기보다 어디서 어긋났는지부터 찾는 편이에요.",
      performing: "눈에 보이는 결과가 남는 일에서 힘이 나요. 과정만 길고 결과가 흐릿한 일에서는 동력이 빨리 떨어져요.",
    }),
    ja: ex({
      starting: "何を作るのか絵が見えてから手が動くほうです。目標がぼやけていると、始めること自体を先延ばしにします。",
      progressing: "一気に片づけるより、毎日少しずつ積み上げるタイプです。全体の骨組みを先に決めて、細部は後から埋めます。",
      collaborating: "先頭に立つより、間をつなぐ役が楽です。意見が割れたら、それぞれの望みを整理して見せる形でほどきます。",
      troubled: "まず状況をもう一度確かめ、原因を絞ります。慌てて手を入れるより、どこでずれたかを先に探します。",
      performing: "目に見える結果が残る仕事で力が出ます。過程ばかり長くて結果がぼやける仕事では、勢いが早く落ちます。",
    }),
    en: ex({
      starting: "Hands start moving once the finished thing can be pictured. A fuzzy goal doesn't get a slow start; it gets postponed.",
      progressing: "Builds a little every day rather than in one all-nighter. Frames the whole structure first and fills in the details later.",
      collaborating: "Happier bridging the group than leading it. When opinions split, lays out what each side actually wants and lets that do the arguing.",
      troubled: "First re-checks the situation and narrows down the cause. Finding where things went off the rails comes before any quick fix.",
      performing: "Energy comes from work that leaves a visible result. Long processes with a blurry payoff drain the motivation fast.",
    }),
    zh: ex({
      starting: "要先看到想做成什么样，手才会动。目标模糊的话，连开始都会往后拖。",
      progressing: "不爱一口气赶完，更愿意每天往上垒一点。先搭好整体框架，细节后面再填。",
      collaborating: "比起带头，更习惯做中间协调的那个人。意见分开时，把各方想要的整理出来摆给大家看，事情就顺了。",
      troubled: "先把情况重新核一遍，把原因缩小。不急着下手，先找到是哪里偏了。",
      performing: "能留下看得见的成果的事最有劲。过程漫长、结果模糊的事，动力掉得很快。",
    }),
  },

  environment: {
    ko: ex({
      energizing: ["방법은 맡기고 결과로 평가하는 팀", "혼자 몰입할 수 있는 시간이 보장되는 일정", "실력으로 인정받는 분위기"],
      draining: ["과정을 자주 보고해야 하는 관리 방식", "기준 없이 자주 바뀌는 지시", "말 많은 회의가 하루를 채우는 조직"],
      summary: "정해진 방식만 반복하는 환경보다, 스스로 판단하고 개선할 여지가 있는 환경에서 능력이 잘 드러나요.",
      emphasis: "스스로 판단하고 개선할 여지가 있는 환경",
      roles: ["기획", "리서치", "혼자 깊게 파는 전문 영역"],
      roleNote: "방법을 스스로 정할 여지가 큰 자리일수록 강점이 잘 보이는 편이에요.",
    }),
    ja: ex({
      energizing: ["やり方は任せて結果で評価してくれるチーム", "ひとりで集中できる時間が確保された日程", "実力で認められる空気"],
      draining: ["途中経過を頻繁に報告させる管理", "基準なしにころころ変わる指示", "長い会議で一日が埋まる職場"],
      summary: "決まった手順を繰り返す環境より、自分で判断して改善できる余地のある環境で力がよく出ます。",
      emphasis: "自分で判断して改善できる余地のある環境",
      roles: ["企画", "リサーチ", "ひとりで深く掘る専門領域"],
      roleNote: "やり方を自分で決められる余地が大きい立場ほど、強みが見えやすくなります。",
    }),
    en: ex({
      energizing: ["A team that hands over the method and judges by results", "A calendar with protected blocks of solo focus", "A culture where competence is what earns respect"],
      draining: ["Management that wants progress reports every step of the way", "Instructions that change often and for no stated reason", "Days filled with long, talky meetings"],
      summary: "Ability shows far more in a setting with room to judge and improve things independently than in one that repeats a fixed routine.",
      emphasis: "room to judge and improve things independently",
      roles: ["Planning", "Research", "A specialist area to dig into alone"],
      roleNote: "The more freedom a role gives over how the work gets done, the more clearly the strengths come through.",
    }),
    zh: ex({
      energizing: ["方法交给自己、只看结果的团队", "能保证独自专注时间的日程", "靠实力说话的氛围"],
      draining: ["每一步都要汇报进度的管理方式", "没有标准、说变就变的指示", "一天被冗长会议填满的组织"],
      summary: "比起只重复固定做法的环境，在有余地自己判断、自己改进的环境里，能力更容易显出来。",
      emphasis: "有余地自己判断、自己改进的环境",
      roles: ["策划", "调研", "可以一个人深挖的专业领域"],
      roleNote: "越是能自己决定做法的位置，优势越看得清。",
    }),
  },

  relating: {
    ko: ex([
      { label: "처음 만날 때", value: "거리를 두고 관찰부터. 먼저 다가가기보다 상대를 파악한 뒤 마음을 열어요." },
      { label: "가까워진 뒤에는", value: "말수는 적어도 챙기는 건 확실해요. 한 번 믿은 사람은 오래 곁에 둬요." },
      { label: "갈등이 생기면", value: "바로 맞서지 않고 한 발 물러나 정리해요. 시간이 지나 차분해진 뒤에 말을 꺼내요." },
    ]),
    ja: ex([
      { label: "初対面のとき", value: "距離を取って観察から。自分から近づくより、相手をつかんでから心を開きます。" },
      { label: "親しくなったあと", value: "口数は少なくても気配りは確かです。いちど信じた人は長くそばに置きます。" },
      { label: "揉めたとき", value: "すぐ向き合わず、一歩引いて整えます。時間が経って落ち着いてから切り出します。" },
    ]),
    en: ex([
      { label: "On first meeting", value: "Keeps a little distance and watches. Opens up only after getting a read on the other person." },
      { label: "Once close", value: "Few words, but the care is unmistakable. Someone trusted once stays trusted for a long time." },
      { label: "When conflict comes", value: "Steps back rather than squaring off. Brings it up later, once things have cooled." },
    ]),
    zh: ex([
      { label: "初次见面", value: "先保持距离观察。不主动靠近，摸清对方之后才打开心。" },
      { label: "熟了以后", value: "话不多，但照顾得很到位。信过一次的人，会放在身边很久。" },
      { label: "起冲突时", value: "不正面硬顶，先退一步理一理。等平静下来再开口。" },
    ]),
  },

  love: {
    ko: ex([
      { label: "관계가 시작될 때", body: "호감이 있어도 먼저 표현하지 않는 편. 상대가 다가와야 마음을 확인하고 움직여요." },
      { label: "관계가 이어질 때", body: "말로 사랑을 확인하는 것보다 함께 보내는 시간으로 보여 줘요. 그래서 표현이 적다는 말을 듣기도 해요." },
    ]),
    ja: ex([
      { label: "関係が始まるとき", body: "好意があっても自分からは言わないほうです。相手が近づいてきてから気持ちを確かめて動きます。" },
      { label: "関係が続くとき", body: "言葉で愛情を確かめるより、一緒に過ごす時間で示します。そのぶん「表現が少ない」と言われることもあります。" },
    ]),
    en: ex([
      { label: "When something starts", body: "Interest doesn't get announced. The other person has to come closer first; only then does the feeling get checked and acted on." },
      { label: "When it continues", body: "Shows affection through shared time rather than words, which sometimes earns the complaint that not enough gets said." },
    ]),
    zh: ex([
      { label: "关系开始时", body: "有好感也不先表态。要等对方靠近，才会确认自己的心意再行动。" },
      { label: "关系持续时", body: "不靠嘴上确认感情，而是用一起度过的时间来表达。所以偶尔会被说\"不够会表达\"。" },
    ]),
  },

  compatibility: {
    ko: ex({
      good: ["말과 행동이 일치하고 약속을 지키는 사람", "혼자 있는 시간을 존중해 주는 사람"],
      clash: ["즉흥적으로 계획을 바꾸고 즉답을 요구하는 사람", "감정을 그때그때 크게 드러내는 사람"],
    }),
    ja: ex({
      good: ["言葉と行動が一致していて約束を守る人", "ひとりの時間を尊重してくれる人"],
      clash: ["思いつきで予定を変え、即答を求める人", "感情をその場で大きく表に出す人"],
    }),
    en: ex({
      good: ["Someone whose words and actions line up, and who keeps promises", "Someone who respects time spent alone"],
      clash: ["Someone who rewrites plans on a whim and wants an answer right now", "Someone whose feelings arrive loud and in the moment"],
    }),
    zh: ex({
      good: ["说到做到、守约的人", "尊重独处时间的人"],
      clash: ["想一出是一出、还要人马上答复的人", "情绪当场就大起大落的人"],
    }),
  },

  wealth: {
    ko: ex({
      points: [
        { label: "돈이 모이는 방식", body: "한 번에 크게 벌기보다 꾸준히 쌓는 구조가 맞아요. 전문성이 깊어질수록 수입이 계단식으로 올라가는 흐름이에요." },
        { label: "돈이 새는 지점", body: "큰 지출보다 '이 정도는 괜찮지' 하는 작은 소비가 모여서 새요. 특히 배우고 갖추는 데 드는 돈은 아끼지 않는 편이에요." },
      ],
      summary: "투자는 단기 매매보다 긴 호흡의 적립식이 타고난 성향과 잘 맞아요.",
      emphasis: "긴 호흡의 적립식",
    }),
    ja: ex({
      points: [
        { label: "お金が貯まる形", body: "一度に大きく稼ぐより、こつこつ積む構造が合います。専門性が深まるほど収入が階段状に上がる流れです。" },
        { label: "お金が漏れる場所", body: "大きな出費より「この程度なら」という小さな消費が重なって漏れます。とくに学びや道具にかけるお金は惜しまないほうです。" },
      ],
      summary: "投資は短期の売買より、息の長い積み立てが生まれつきの性分に合います。",
      emphasis: "息の長い積み立て",
    }),
    en: ex({
      points: [
        { label: "How money accumulates", body: "Steady building suits better than one big score. As expertise deepens, income tends to climb in steps rather than leaps." },
        { label: "Where money leaks", body: "Not through big purchases but through a pile of 'this much is fine' small ones. Spending on learning and good tools in particular never feels like spending." },
      ],
      summary: "For investing, a slow and steady contribution plan fits the natural temperament far better than short-term trading.",
      emphasis: "a slow and steady contribution plan",
    }),
    zh: ex({
      points: [
        { label: "钱是怎么攒起来的", body: "不适合一把赚大的，适合稳稳往上垒。专业越深，收入越像上台阶一样往上走。" },
        { label: "钱从哪里漏掉", body: "不是大额支出，而是一堆\"这点没关系\"的小消费加起来漏掉的。尤其是花在学习和装备上的钱，从来不手软。" },
      ],
      summary: "投资方面，比起短线买卖，长线定投更贴合天生的性子。",
      emphasis: "长线定投",
    }),
  },

  playbook: {
    ko: ex([
      { title: "결정에는 마감 시간을 만들어두기", body: "충분히 살피는 건 강점이지만 선택지가 계속 열려 있으면 생각도 계속 길어져요. 중요한 결정일수록 언제까지 정한다는 선을 먼저 만들어두는 게 좋아요." },
      { title: "혼자 정리하는 시간을 일정에 넣기", body: "사람들 속에서 하루를 보낸 뒤엔 생각이 엉켜 있어요. 그 시간을 남는 시간에 맡기지 말고 일정에 먼저 박아 두면 결정의 질이 달라져요." },
      { title: "절반쯤 정리됐을 때 공유하기", body: "다 정리된 뒤 말하려는 습관은 좋은 생각을 늦게 꺼내게 해요. 중간 생각을 먼저 내놓으면 주변이 채워 주고, 결과도 더 빨리 나와요." },
      { title: "결과가 남는 일을 앞에 두기", body: "눈에 보이는 결과에서 힘이 나는 사람이에요. 긴 과제라면 중간 결과물을 작게 끊어 두면 동력이 끝까지 이어져요." },
    ]),
    ja: ex([
      { title: "決断に締め切りを置く", body: "十分に見極めるのは強みですが、選択肢が開いたままだと考えも伸び続けます。大事な決断ほど「いつまでに決める」という線を先に引いておくとよいです。" },
      { title: "ひとりで整える時間を予定に入れる", body: "人の中で一日を過ごしたあとは考えが絡まっています。その時間を余った時間に任せず、先に予定へ入れておくと判断の質が変わります。" },
      { title: "半分まとまったら共有する", body: "全部整えてから話す癖があると、せっかくの考えを出すのが遅くなります。途中の考えを先に出せば周りが埋めてくれ、結果も早く出ます。" },
      { title: "結果が残る仕事を前に置く", body: "目に見える結果で力が出る人です。長い課題なら途中の成果物を小さく切っておくと、勢いが最後まで続きます。" },
    ]),
    en: ex([
      { title: "Give every decision a deadline", body: "Looking carefully is a strength, but as long as the options stay open the thinking keeps stretching. The bigger the call, the more it helps to draw a line first: decided by this point, whatever happens." },
      { title: "Put solo time on the calendar", body: "After a day among people the thoughts are tangled. Don't leave that untangling to whatever time is left over; book it first, and the quality of decisions changes." },
      { title: "Share at the halfway point", body: "The habit of speaking only once everything is polished delays the good ideas. Put the half-formed version out early, let others fill it in, and the result arrives sooner." },
      { title: "Lead with work that leaves a mark", body: "Visible results are where the energy comes from. On a long project, cut the work into small deliverables and the momentum carries through to the end." },
    ]),
    zh: ex([
      { title: "给决定定个截止时间", body: "看得仔细是优点，但选项一直开着，想法也会一直拖长。越重要的决定，越要先划一条线：到什么时候一定要定。" },
      { title: "把独处时间排进日程", body: "在人群里过完一天，脑子是乱的。别把整理的时间留给\"有空再说\"，先排进日程，决定的质量就不一样。" },
      { title: "想到一半就先分享", body: "等全想好再说的习惯，会让好想法出来得太晚。先把半成品拿出来，旁人会帮着补，结果也来得更快。" },
      { title: "把能留下成果的事放前面", body: "是靠看得见的结果来攒劲的人。长周期的任务，就把中间成果切小一点，劲头才能撑到最后。" },
    ]),
  },
} satisfies Record<string, Record<Locale, string>>;
