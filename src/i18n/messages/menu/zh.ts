import type { ko } from "./ko";

export const zh: typeof ko = {
  support: { error: "反馈问题", feedback: "提出建议", refund: "申请退款" },
  menuAria: "菜单",
  accountAria: "账户菜单",
  loginHint: "登录后，你的角色和报告会保存到账户里。",
  login: "登录",
  logout: "退出登录",
  mySaju: "我的八字",
  honorific: (name: string) => name,
};
