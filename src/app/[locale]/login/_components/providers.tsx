import type { ReactNode } from "react";
import type { ProviderId } from "@/lib/auth/providers";
import { GoogleIcon, KakaoIcon, LineIcon } from "./social-icons";

/** 로그인 버튼을 그릴 수 있는 공급자 = 서버에 등록된 공급자(`lib/auth/providers`). */
export type SocialProvider = ProviderId;

export const SOCIAL_PROVIDERS: SocialProvider[] = ["kakao", "line", "google"];

/**
 * 버튼의 아이콘과 색. 표시명은 login 사전의 `provider` 가 든다 — 언어별 표기(ja 카타카나)가 다르다.
 * 어느 언어에 어떤 버튼을 낼지는 여기가 아니라 `lib/auth/exposure` 가 정한다.
 */
interface ProviderConfig {
  icon: ReactNode;
  buttonClassName: string;
}

export const PROVIDER_CONFIG: Record<SocialProvider, ProviderConfig> = {
  kakao: {
    icon: <KakaoIcon />,
    buttonClassName: "bg-[#FEE500] text-black/85 hover:brightness-[.97]",
  },
  line: {
    icon: <LineIcon />,
    buttonClassName: "bg-[#06C755] text-white hover:brightness-[.96]",
  },
  google: {
    icon: <GoogleIcon />,
    buttonClassName: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  },
};
