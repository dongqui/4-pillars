import { Link } from "@/i18n/Link";
import type { Locale } from "@/i18n/locales";
import { t as common } from "@/i18n/messages/common";
import { t } from "@/i18n/messages/landing";
import { characterView } from "@/i18n/messages/characters";
import { characterById } from "@/lib/saju-core/character";
import { CharacterCardStack } from "./CharacterCardStack";

/**
 * 시안이 세워 둔 세 장. 오행이 겹치지 않아 서피스 색이 서로 다르게 보인다
 * (화 · 목 · 금). 가운데 앞장은 시안과 같은 갑자다.
 */
// 60갑자 순번: 병인=2 · 갑자=0 · 신미=7 (characterById 의 id 는 갑자가 0).
const STACK = [characterById(2), characterById(0), characterById(7)] as const;

export function CharacterSection({ locale }: { locale: Locale }) {
  const m = t(locale).character;
  const cards = STACK.map((c) => characterView(locale, c));
  return (
    <section
      id="character"
      className="overflow-x-clip border-y border-slate-100 bg-slate-50 py-[clamp(56px,8vw,88px)]"
    >
      <div className="mx-auto max-w-[1120px] px-5 md:px-8">
        <div className="flex flex-col items-center gap-[clamp(32px,4vw,56px)] md:grid md:grid-cols-2">
          <div className="min-w-0">
            <h2 className="mb-[18px] text-[clamp(28px,4vw,46px)] font-bold leading-[1.14] tracking-[-0.035em]">
              {m.title1}
              <br />
              {m.title2}
            </h2>
            <p className="mb-8 max-w-[450px] text-[17px] leading-[1.65] text-slate-500 [text-wrap:pretty]">
              {m.body}
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/funnel?step=name"
                className="rounded-[13px] bg-accent px-6 py-3.5 text-[15.5px] font-semibold text-white hover:bg-accent-700"
              >
                {m.cta}
              </Link>
              <span className="text-sm font-bold text-wood-ink">{common(locale).free}</span>
            </div>
          </div>

          <CharacterCardStack cards={[cards[0], cards[1], cards[2]]} />
        </div>
      </div>
    </section>
  );
}
