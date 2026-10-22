import type { ReactNode } from "react";
import { AppleIcon, GoogleIcon, KakaoIcon, LineIcon } from "./social-icons";

export type SocialProvider = "kakao" | "line" | "google" | "apple";

export const SOCIAL_PROVIDERS: SocialProvider[] = [
  "kakao",
  "line",
  "google",
  "apple",
];

/** 표시명은 login 사전의 `provider` 가 든다 — 언어별 표기(ja 카타카나)가 다르다. */
interface ProviderConfig {
  icon: ReactNode;
  buttonClassName: string;
}

export const PROVIDER_CONFIG: Record<SocialProvider, ProviderConfig> = {
  kakao: {
    icon: <KakaoIcon />,
    buttonClassName:
      "bg-[#FEE500] text-black/85 hover:brightness-[0.97] border-0",
  },
  line: {
    icon: <LineIcon />,
    buttonClassName:
      "bg-[#06C755] text-white hover:brightness-[0.96] border-0",
  },
  google: {
    icon: <GoogleIcon />,
    buttonClassName:
      "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50",
  },
  apple: {
    icon: <AppleIcon />,
    buttonClassName:
      "bg-slate-900 text-white hover:bg-slate-800 border-0",
  },
};
