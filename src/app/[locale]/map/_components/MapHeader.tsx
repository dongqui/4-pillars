"use client";

import { Link } from "@/i18n/Link";
import { useLocale } from "@/i18n/client";
import { localePath } from "@/i18n/path";
import { t as common } from "@/i18n/messages/common";
import { t } from "@/i18n/messages/map";
import { BrandLogo } from "@/components/BrandLogo";

/**
 * 지도 위의 헤더바. 언제나 보인다.
 *
 * 한동안은 지도를 만지면 위로 숨고 빈 곳을 탭하면 돌아왔다. 화면을 넓게 쓰려던
 * 것인데, 숨었다는 사실 자체를 모르면 되돌릴 방법도 모른다는 문제가 있어
 * 4px 손잡이를 남겨야 했고 판이 열릴 때는 예외로 다시 띄워야 했다 — 규칙이
 * 셋이었다. 상시 표시로 바꾸면서 그 셋이 전부 사라졌다. 56px 을 돌려받는
 * 대신 나가는 길이 언제나 같은 자리에 있다.
 *
 * 토스트는 여기가 갖고 있지 않다. 삭제 실패도 같은 자리에 떠야 하는데 그것을
 * 아는 곳은 MapShell 이라, 두 벌을 만들지 않고 MapShell 로 올렸다.
 */
export function MapHeader({
  shareId,
  loggedIn,
  onToast,
}: {
  shareId: string;
  loggedIn: boolean;
  onToast: (message: string) => void;
}) {
  const locale = useLocale();
  const m = t(locale).header;

  async function share() {
    // 앱 밖으로 나가는 유일한 내부 URL 이다 — 받는 사람은 쿠키가 없으니 접두사가 곧 언어다.
    const url = `${window.location.origin}${localePath(locale, `/map/${shareId}`)}`;
    // OS 공유 시트가 있으면 그쪽이 낫다 — 사용자가 이미 아는 UI 다.
    if (navigator.share) {
      try {
        await navigator.share({ title: common(locale).terms.map, url });
        return;
      } catch {
        // 사용자가 취소한 경우도 여기로 온다. 복사로 물러선다.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      onToast(m.copied);
    } catch {
      onToast(m.copyFailed);
    }
  }

  return (
    <header
        // 세이프 에어리어 인셋은 헤더 높이(h-14, 56px) 를 늘리는 오프셋으로
        // 얹는다 — 안쪽 padding 으로 넣으면 노치 기기(세이프 인셋 44~59px)에서
        // 내부 flex 행이 h-14 박스보다 커져 블러 배경 밖, 캔버스 위로
        // 삐져나온다. 이 라우트의 기준 기기(375×812)로는 이 코드만으로
        // 실기기 확인을 못 했다 — 노치 폰을 가진 사람이 검증해 주면 좋겠다.
        // flex 컬럼의 첫 행이라 더는 고정(fixed)이 필요 없다 — shrink-0 으로
        // in-flow 에 남긴다.
      className="shrink-0 z-30 border-b border-slate-100 bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur-[14px]"
    >
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Link href={loggedIn ? "/home" : "/"} className="shrink-0 text-slate-900">
          <BrandLogo size="xs" tone="dark" />
        </Link>

        <button
          type="button"
          onClick={share}
          className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          {m.share}
        </button>
      </div>
    </header>
  );
}
