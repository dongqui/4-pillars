import type { ko } from "./ko";

const pad2 = (n: number) => String(n).padStart(2, "0");

export const en: typeof ko = {
  layout: {
    eyebrow: "Your birth details",
    title1: "Tell us a few things",
    title2: "and we'll read your chart",
    lead: "The more precise your birth details, the deeper the report.",
    secure: "🔒 Your details are stored securely",
    backAria: "Back",
  },
  footer: {
    prev: "← Back",
    next: "Next",
    start: "Read my chart",
  },
  stepper: {
    name: { label: "Name", sub: "Shown on your report" },
    gender: { label: "Gender", sub: "For the yin-yang reading" },
    birth: { label: "Date of birth", sub: "Calendar conversion" },
    time: { label: "Time of birth", sub: "For the Hour Pillar" },
    birthplace: { label: "Place of birth", sub: "Regional adjustment" },
    review: { label: "Review", sub: "Check what you entered" },
  },
  leave: {
    title: "Stop here?",
    desc: "If you leave now, what you've entered is lost. You'll start over next time.",
    stay: "Keep going",
    leave: "Leave",
  },
  calculating: {
    line: (name: string) => (name ? `Setting up ${name}'s chart` : "Setting up your chart"),
  },
  name: {
    title: "What's your name?",
    sub: "This is the name shown on your report.",
    placeholder: "Name",
    aria: "Name",
  },
  gender: {
    title1: (name: string) => (name ? `${name}, what's` : "What's"),
    title2: "your gender?",
    sub: "Used for the yin-yang reading.",
    aria: "Gender",
    male: "Male",
    female: "Female",
  },
  birth: {
    title1: "Enter your",
    title2: "date of birth",
    sub: "Pick the calendar first.",
    solar: "Solar",
    lunar: "Lunar",
    lunarNote: "Lunar dates follow the Korean lunar calendar. It can differ from the Chinese one by a day on rare occasions.",
    placeholder: "Choose a date",
    aria: "Date of birth",
    leap: "Leap month",
    leapHint: (month: number) => `Turn on if you were born in the leap (repeated) month ${month}`,
    sheetTitle: "Date of birth",
    wheel: {
      year: { label: "Year", format: (v: number) => `${v}` },
      month: { label: "Month", format: (v: number) => `${v}` },
      day: { label: "Day", format: (v: number) => `${v}` },
    },
  },
  time: {
    title1: "What time",
    title2: "were you born?",
    sub: "Used to set the Hour Pillar.",
    placeholder: "Choose a time",
    aria: "Time of birth",
    dontKnow: "I don't know my birth time",
    sheetTitle: "Time of birth",
    wheel: {
      hour: { label: "Hour", format: (v: number) => pad2(v) },
      minute: { label: "Min", format: (v: number) => pad2(v) },
    },
  },
  place: {
    title: "Where were you born?",
    sub: "The time zone and longitude of your birthplace adjust the Hour Pillar.",
    searchPlaceholder: "Search regions",
    searchAria: "Search regions",
    noResult: "No results",
    dontKnow: "Not sure (use the country's main region)",
    singleZone: "Calculated in this country's time zone.",
    noCorrection: "The Hour Pillar uses clock time, without longitude adjustment.",
  },
  review: {
    title1: "Check what",
    title2: "you entered",
    sub: "If it looks right, we'll start the reading.",
    keys: { name: "Name", gender: "Gender", birth: "Date of birth", time: "Time of birth", place: "Place of birth" },
    unknownPlace: "Birthplace unknown",
    calendarLabel: (calendar: "solar" | "lunar", isLeapMonth: boolean, date: string | null) =>
      `${calendar === "solar" ? "Solar" : isLeapMonth ? "Lunar (leap month)" : "Lunar"} ${date ?? "-"}`,
  },
};
