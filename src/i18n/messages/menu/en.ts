import type { ko } from "./ko";

export const en: typeof ko = {
  support: { error: "Report a problem", feedback: "Send feedback", refund: "Request a refund" },
  menuAria: "Menu",
  accountAria: "Account menu",
  loginHint: "Log in to keep your character and reports in your account.",
  login: "Log in",
  logout: "Log out",
  mySaju: "My Saju",
  honorific: (name: string) => name,
};
