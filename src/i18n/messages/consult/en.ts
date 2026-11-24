import type { ko } from "./ko";

export const en: typeof ko = {
  meta: { title: "Consultation" },
  board: {
    eyebrow: "CONSULT",
    title: "Consultation",
    newButton: "New",
    ticketLabel: "Tickets",
    ticketCount: (n: number) => `${n}`,
    perConsult: "1 ticket per consultation",
    prompt: "What's on your mind?",
    placeholder: "Write freely about what's troubling you",
    aria: "Your concern",
    start: "Start with 1 ticket",
    calling: "Calling your counselor…",
    startFailed: "Couldn't start the consultation",
    offline: "Connection lost. Please try again",
  },
  empty: {
    title: "No consultations yet",
    desc: "Write down what's on your mind, just as it is. We'll put together an answer based on your chart.",
    cta: "Start a consultation",
  },
  subject: { label: "Chart for this consultation" },
  ticketModal: {
    title: "You need a ticket",
    desc: (turns: number) =>
      `Starting a consultation takes 1 ticket. Once it's open, you can send up to ${turns} messages.`,
    balance: "Your tickets",
    count: (n: number) => `${n}`,
    buy: "Buy tickets",
    later: "Maybe later",
  },
  list: {
    untitled: "Not started yet",
    done: "Done",
    progress: (used: number, limit: number) => `${used}/${limit}`,
  },
  room: {
    newTitle: "New consultation",
    backAria: "Back to consultations",
    closedBadge: "Closed",
    closedNote: "This consultation is closed.",
    startNew: "Start a new consultation",
    remaining: (n: number) => `${n} left`,
    replyFailed: "No reply came back",
    offline: "Connection lost. Please try again",
    typing: "Your counselor is writing",
  },
  composer: {
    placeholder: "Write freely about what's troubling you",
    aria: "Your question",
    send: "Send",
  },
};
