import type { ko } from "./ko";

export const zh: typeof ko = {
  updated: (date: string) => `最近修订日期：${date}`,
  translationNote: "本文为韩文版的译文。内容如有出入，以韩文版为准。",
  nav: {
    terms: "服务条款",
    privacy: "隐私政策",
    refund: "退款政策",
    business: "经营者信息",
  },
};
