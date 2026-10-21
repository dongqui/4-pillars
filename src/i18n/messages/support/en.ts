import type { ko } from "./ko";

export const en: typeof ko = {
  kinds: {
    error: {
      title: "Report a problem",
      desc: "Pick the service that broke and tell us what happened.",
      picker: "Which service",
      textLabel: "Details",
      placeholder: "Which screen, and what went wrong?",
      submit: "Send report",
      sentTitle: "Got it",
      sentDesc: "We'll look into it and reply to the email on your account.",
    },
    feedback: {
      title: "Send feedback",
      desc: "What worked, what didn't. Anything helps.",
      picker: null,
      textLabel: "Message",
      placeholder: "Write whatever you'd like.",
      submit: "Send feedback",
      sentTitle: "Thanks for the feedback",
      sentDesc: "We'll use it to make the service better.",
    },
    refund: {
      title: "Refund tickets",
      desc: "Choose the purchase to refund.",
      picker: "Refundable tickets",
      textLabel: "Notes (optional)",
      placeholder: "Add context if it helps.",
      submit: "Get a refund",
      sentTitle: "Refund complete",
      sentDesc: null,
    },
  },
  refundReasons: ["Paid by mistake", "No result came back", "Not what I expected", "Other"],
  refund: {
    policy: [
      "Only unused tickets within 7 days of purchase can be refunded.",
      "Used tickets are counted at 1,000 KRW each, and bonus tickets aren't refunded.",
    ],
    reason: "Reason",
    button: (amount: string | null) => (amount === null ? "Get a refund" : `Refund ${amount}`),
    pendingTitle: "Refund received",
    sentDesc: (amount: string, pending: boolean) =>
      pending
        ? "Your refund is in progress. It may take a little while."
        : `${amount} goes back to your payment method. Allow 3 to 7 days depending on your card issuer.`,
    balance: (n: number) => (n === 1 ? "1 ticket left" : `${n} tickets left`),
    noRefundable: "No refundable tickets right now",
  },
  option: {
    report: "Report",
    match: "Compatibility",
    consult: "Consultation",
    flow: (year: number | null) => (year === null ? "The year ahead" : `${year} year ahead`),
    map: "Relationship map",
    other: "Other",
    otherSub: "Something not in the list",
    deleted: "Deleted item",
    untitledConsult: "Untitled consultation",
    pair: (a: string, b: string) => `${a} × ${b}`,
    purchase: (tickets: string, amount: string) => `${tickets} · ${amount}`,
    refundSub: (remaining: number, amount: string) =>
      `${remaining} left → ${amount} refund`,
  },
  date: {
    today: "Today",
    yesterday: "Yesterday",
    monthDay: (m: number, d: number) =>
      `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${d}`,
  },
  fail: "Couldn't send. Please try again in a moment.",
  loadFailed: "Couldn't load the list.",
  retry: "Retry",
  sending: "Sending…",
  ok: "OK",
  close: "Close",
};
