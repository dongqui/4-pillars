import type { ko } from "./ko";

export const zh: typeof ko = {
  back: "← 返回",
  title: (brand: string) => `欢迎来到 ${brand}`,
  lead1: "一键登录，3 秒开始。",
  lead2: "第一次来会自动注册。",
  error: {
    oauth: "登录失败了。请再试一次。",
    email1: "需要同意提供邮箱才能注册。",
    email2: "我们需要邮箱来给你发送付款收据。",
    review: "账号(邮箱)或密码不正确。",
    throttled: "尝试次数太多了。请 10 分钟后再试。",
  },
  provider: {
    kakao: "使用 Kakao 继续",
    google: "使用 Google 继续",
    line: "使用 LINE 继续",
    apple: "使用 Apple 继续",
  },
  recent: "最近登录",
  review: {
    or: "或",
    id: "账号或邮箱",
    password: "密码",
    submit: "登录",
  },
  notice: {
    before: (brand: string) => `继续即表示你同意 ${brand} 的`,
    terms: "服务条款",
    between: "和",
    privacy: "隐私政策",
    after: "。",
  },
  secure: "🔒 你输入的出生信息会被安全保管",
};
