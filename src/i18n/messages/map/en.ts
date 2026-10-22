import type { ko } from "./ko";

export const en: typeof ko = {
  meta: {
    title: "Relationship map",
    titleOf: (name: string) => `${name}'s relationship map`,
    description: (count: number) =>
      count === 1 ? "A relationship map with 1 person." : `A relationship map with ${count} people.`,
  },
  roles: {
    labels: {
      fill: "Someone who fills you up",
      beside: "Someone who stands beside you",
      express: "Someone who lets you express yourself",
      move: "Someone who gets you moving",
      refine: "Someone who shapes you",
    },
    features: { yukhap: "六合", chung: "沖" },
    // 52px 배지 — 7자 이내. map.test.ts 가 잠근다.
    titles: {
      fill: { none: "Battery", yukhap: "Vitamin", chung: "Tonic" },
      beside: { none: "Ally", yukhap: "Bestie", chung: "Rival" },
      express: { none: "Stage", yukhap: "Muse", chung: "Button" },
      move: { none: "Alarm", yukhap: "Tandem", chung: "Flint" },
      refine: { none: "Fence", yukhap: "Signal", chung: "Chisel" },
    },
  },
  notes: {
    natureWords: { 목: "tree", 화: "fire", 토: "soil", 금: "metal", 수: "water" },
    bridge: {
      목: {
        fill: "Like water seeping into the roots to grow a tree, this person's energy flows your way.",
        beside: "Like two trees in the same forest, you two carry the same kind of energy.",
        express: "Like a tree feeding a fire, your energy comes alive and bright around this person.",
        move: "Like a tree pushing its roots through the soil, your energy finds room to grow beside this person.",
        refine: "Like metal carving a tree into shape, this person's energy refines you.",
      },
      화: {
        fill: "Like a tree keeping a fire alive, this person's energy flows your way.",
        beside: "Like two fires burning side by side, you two carry the same kind of energy.",
        express: "Like fire warming soil until it hardens, your energy reaches this person and settles in.",
        move: "Like fire heating metal, your energy wakes up and finds work to do beside this person.",
        refine: "Like water keeping a fire in check, this person's energy keeps your momentum even.",
      },
      토: {
        fill: "Like the ashes of a fire enriching the soil, this person's energy builds up in you.",
        beside: "Like soil from the same field, you two carry the same kind of energy.",
        express: "Like soil bringing forth metal, your energy takes shape through this person.",
        move: "Like soil guiding the path of water, your energy finds its direction and moves beside this person.",
        refine: "Like a tree holding the soil with its roots, this person's energy keeps you from scattering.",
      },
      금: {
        fill: "Like metal ripening within the soil, this person's energy supports you and makes you firm.",
        beside: "Like two pieces of metal from the same vein, you two carry the same kind of energy.",
        express: "Like water beading on the tip of metal, your energy begins to flow through this person.",
        move: "Like metal that becomes a tool once it meets a tree, your energy finds its use and moves beside this person.",
        refine: "Like fire tempering metal, this person's energy tempers you.",
      },
      수: {
        fill: "Like clear water springing up where there is metal, this person's energy flows your way.",
        beside: "Like two streams of water meeting into one, you two carry the same kind of energy.",
        express: "Like water soaking a tree to help it grow, your energy grows through this person.",
        move: "Like water handling the heat of a fire, your energy finds its reason to move beside this person.",
        refine: "Like soil forming a bank to guide the water, this person's energy steadies your flow.",
      },
    },
    nickname: {
      fill: {
        none: "Someone who quietly recharges what was running low. They don't have to do anything obvious. After time together, you somehow have more battery left.",
        yukhap: "A steady, seeping kind of recharge, like a daily vitamin you notice most on the days you skip. The flow doesn't break, so time spent together turns straight into energy.",
        chung: "It can taste bitter in the moment, but looking back, it was the refill you needed. Like a tonic, this person points at your empty spots and fills them in a way that isn't always comfortable.",
      },
      beside: {
        none: "An ally who looks the same way and walks beside you. You understand each other without much explaining, and together you go farther than alone.",
        yukhap: "Alike in kind and in sync in flow, this is a bestie you can be around for a long time without getting tired. Just having them nearby makes you feel backed up.",
        chung: "Alike enough to clash often, which makes this a rival. Not wanting to lose makes you both grow, and around this person you push yourself one notch harder.",
      },
      express: {
        none: "Around this person, words and ideas come out easily. It's a stage where you want to try anything and your mind loosens up.",
        yukhap: "Expression flows and so does the connection, so just thinking of this muse gives you things you want to do. They bring out the most vivid version of you.",
        chung: "This person presses your button. The moment it's pressed, reactions and feelings you usually keep in come tumbling out. Expression can run hot, but once it's out, you feel lighter.",
      },
      move: {
        none: "Seeing this person reminds you of what you've been putting off. Like an alarm, they stir a mind that had gone still and set you in front of what needs doing.",
        yukhap: "The push to move comes with a flow that locks in, so working on something together feels like riding in tandem. Around them, things just start rolling.",
        chung: "It's hard to sit still around this person. The friction strikes like flint, and a lukewarm mood suddenly starts its engine. Just keep an eye on the speed so it doesn't overheat.",
      },
      refine: {
        none: "When you drift past the line, this person is the fence that holds the edge. Most days you forget it's there, then one day you're glad it is.",
        yukhap: "Like a signal that tells you when to stop and when to go, their timing fits you comfortably. Follow their rhythm and the road gets less confusing.",
        chung: "This person shapes you the sharp way, like a chisel. It stings in the moment, but looking back, those words are often what gave you your form.",
      },
    },
    join: (bridge: string, nickname: string) => `${bridge} ${nickname}`,
  },
  header: {
    share: "Share",
    copied: "Link copied",
    copyFailed: "Couldn't copy the link",
  },
  shell: {
    loading: "Opening your relationship map",
    deleteOffline: "You're offline. Try again in a moment",
    deleteGone: "This person was already removed",
    deleteForbidden: "Only the map owner can remove people",
    deleteFailed: "Couldn't remove. Try again in a moment",
  },
  list: {
    total: (n: number) => (n === 1 ? "1 person" : `${n} people`),
    addSelf: "Add me",
    sameDayPillar: "Same day pillar as you.",
    remove: "Remove",
    removeLabel: (name: string) => `Remove ${name}`,
  },
  self: "Me",
  add: {
    title: "Add yourself to the map",
    desc: "Just your name and birth date.",
    name: "Name",
    namePlaceholder: "e.g. Alex Kim",
    birth: "Birth date",
    // 숫자 칸 옆의 짧은 접미사 — 칸이 좁아 한 글자.
    units: { year: "Y", month: "M", day: "D" },
    fieldLabels: { year: "Birth year", month: "Birth month", day: "Birth day" },
    birthInvalid: "Please check the date",
    timeHint: "You don't need the time.",
    submit: "Add to the map",
    submitFor: (name: string) => `Add ${name} to the map`,
    sending: "Adding",
    later: "Maybe later",
    fallbackError: "Try again in a moment",
    networkError: "Your connection is unstable. Try again",
  },
};
