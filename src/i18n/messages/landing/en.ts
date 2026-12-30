import type { ko } from "./ko";

export const en: typeof ko = {
  hero: {
    badge: "Saju, in a language that explains you",
    title1: "What kind of person",
    title2: "are you?",
    lead: "You don't need all of it at once. Start with what you want to know.",
    pricing: { before: "Your character is ", free: "free", middle: ". Go deeper only where you want to, at ", after: "." },
    perTicket: (price: string) => `${price} each`,
    ctaNew: "Create my report",
    ctaMine: "View my report",
    welcomeBack: (name: string) => `Welcome back, ${name} — your last chart is saved.`,
  },
  preview: {
    meta: "Jiwoo · Solar June 14, 1993 4:30 AM · 甲子 Day Pillar",
    headline: "Quiet on the outside, with firm standards and a competitive streak",
    sub: "Gets along with people, but needs time alone to sort out their thoughts.",
    chips: ["Careful observer", "Independent judgment", "Strong sense of duty"],
    sectionNo: "01 · Core personality",
    sectionTitle: "There's a reason you come across this way",
    noteTitle: "Careful observer",
    noteBody:
      "With a 甲 Wood Day Master seated on 子 Water, you take a long look before you move. That's why judgment comes before words.",
  },
  character: {
    title1: "One of 60,",
    title2: "the card that looks like you",
    body: "Sixty basic combinations come from the day you were born. Project Saju puts each one into plain words: your nature, your strengths, and the side you tend to miss, all on one card.",
    cta: "See my character",
  },
  cardStack: {
    oneOf: (n: number) => `one of ${n}`,
  },
  menu: {
    title: (price: string) => `Start free, then ${price} per reading`,
    lead: "Your character is free. No subscriptions, no bundles. Open only what you want to know.",
    note: "Anything you've opened stays available to read again.",
  },
  catalog: {
    character: { title: "My character", desc: "Which of the 60 are you?" },
    full_report: {
      title: "Personality report",
      desc: "Your temperament, how you think, your strengths and areas to grow. How you decide and where you thrive, all in one report.",
    },
    compatibility: { title: "Compatibility for two", desc: "A close look at one relationship." },
    consultation: {
      title: "Consultation",
      desc: "Talk through what's on your mind, grounded in your own chart.",
    },
    yearly_flow: {
      title: "The year ahead",
      desc: "Pick a year and see its big currents, down to how each month shifts.",
    },
  },
  trust: {
    title: "How we read",
    lead: "Exact in calculation, plain in interpretation.",
    badges: [
      { title: "Rooted in classical theory", desc: "Readings follow the long-standing structure of Four Pillars astrology." },
      { title: "Precise calendar calculation", desc: "Your birth date and time are converted to the traditional calendar with precision." },
      { title: "Interpretation you can trace", desc: "Not just conclusions. We show why the chart reads that way." },
    ],
  },
  footer: {
    title1: "Getting to know yourself",
    title2: "starts with one step",
    lead: "Enter your date of birth and start with your character. It's free.",
    ctaNew: "Get started",
    ctaMine: "View my Saju",
    company: {
      ceo: "Representative",
      registration: "Business registration",
      mailOrder: "Mail-order sales registration",
      phone: "Phone",
      contact: "Contact",
    },
    tagline: "Saju, in a language that explains you.",
  },
  nav: {
    login: "Log in",
    start: "Get started",
    mySaju: "View my Saju",
  },
};
