import type { ko } from "./ko";

export const en: typeof ko = {
  updated: (date: string) => `Last updated: ${date}`,
  translationNote:
    "This is a translation of the Korean original. If the two differ, the Korean version prevails.",
  nav: {
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    refund: "Refund Policy",
    business: "Business Information",
  },
};
