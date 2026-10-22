import type { ko } from "./ko";

export const en: typeof ko = {
  meta: { title: "Home" },
  header: {
    tickets: (n: number) => (n === 1 ? "1 ticket" : `${n} tickets`),
  },
  limit: "Your profiles are full. Delete one to save a new one.",
  empty: {
    title: "No character yet",
    desc: "Enter your birth date and time to get one of sixty characters.",
    cta: "Find my character",
  },
  identity: {
    noCharacter: "Can't build a character",
    addShort: "Add",
    add: "Add profile",
    addNew: "Add a new profile",
    full: "Your profiles are full",
    pickAria: "Choose a chart",
    deleteAria: (name: string) => `Delete ${name}'s profile`,
    cannotTitle: "This profile can't have a character",
    cannotDesc: "The saved birth date is outside the range we can calculate (1900–2050).",
  },
  remove: {
    title: (name: string) => `Delete ${name}'s profile?`,
    note: "It disappears from your list. Compatibility results you've already seen stay. A full report opened with a ticket will need to be opened again. This can't be undone.",
    gone: "This profile was already deleted. Please refresh.",
    failed: "Couldn't delete the profile. Please try again in a moment.",
    offline: "Connection lost. Please try again.",
    cancel: "Cancel",
    confirm: "Delete",
    pending: "Deleting...",
  },
  explore: {
    partlyFree: (price: string) => `${price} · partly free`,
    free: "Free",
    report: {
      eyebrow: "Deeper into you",
      title: "Report",
      desc: "Look closer at your temperament, your thinking, and how you feel.",
      cta: "View report →",
    },
    flow: {
      eyebrow: "You, this year",
      title: "The year ahead",
      desc: "Pick a year to see its big picture and how each month shifts.",
      cta: "View the year →",
    },
    consult: {
      eyebrow: "When you want to ask more",
      title: "Consultation",
      desc: "Talk through what's on your mind, grounded in your chart.",
      cta: "Start a consultation →",
    },
    map: {
      eyebrow: "You among people",
      title: "Relationship map",
      desc: "What role do the people around you play in your life?",
      cta: "Add people →",
    },
    match: {
      eyebrow: "Two people",
      title: "Compatibility",
      desc: "Take a close look at your relationship with one person.",
      cta: "View compatibility →",
    },
  },
};
