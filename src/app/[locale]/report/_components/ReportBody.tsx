import type { ReportContent } from "../_lib/report-content";
import type { ReportAccess } from "../_lib/access";
import { paidSectionHeadings } from "@/app/api/saju/_lib/sections";
import type { Locale } from "@/i18n/locales";
import { ReportHero } from "./ReportHero";
import { PersonalitySection } from "./PersonalitySection";
import { OuterInnerSection } from "./OuterInnerSection";
import { StrengthsSection } from "./StrengthsSection";
import { CautionsSection } from "./CautionsSection";
import { LockedSections } from "./LockedSections";
import { EmotionSection } from "./EmotionSection";
import { DecisionsSection } from "./DecisionsSection";
import { WorkStyleSection } from "./WorkStyleSection";
import { EnvironmentSection } from "./EnvironmentSection";
import { RelatingSection } from "./RelatingSection";
import { LoveSection } from "./LoveSection";
import { CompatibilitySection } from "./CompatibilitySection";
import { WealthSection } from "./WealthSection";
import { PlaybookSection } from "./PlaybookSection";

export function ReportBody({
  locale,
  content,
  access,
  profileId,
}: {
  locale: Locale;
  content: ReportContent;
  access: ReportAccess;
  /** 잠긴 섹션의 CTA 를 결제로 보내는 데 쓴다. 픽스처 데모에는 없다. */
  profileId?: string;
}) {
  return (
    <>
      {/* 칩과 카드 제목이 같은 배열(personality)에서 렌더 시점에 나오므로 뷰모델이
          둘을 따로 들고 있을 이유가 없다 — 따로 들면 픽스처가 어긋날 수 있다. */}
      <ReportHero meta={content.meta} headline={content.headline} summary={content.summary} keywords={content.personality.map((t) => t.title)} />
      <PersonalitySection locale={locale} items={content.personality} evidence={content.evidence} />
      <OuterInnerSection locale={locale} data={content.outerVsInner} />
      <StrengthsSection locale={locale} items={content.strengths} />
      <CautionsSection locale={locale} cautions={content.cautions} tip={content.cautionTip} />
      {access.isUnlocked ? (
        <>
          {content.emotion && <EmotionSection locale={locale} items={content.emotion} />}
          {content.decisions && <DecisionsSection locale={locale} content={content.decisions} />}
          {content.workStyle && <WorkStyleSection locale={locale} content={content.workStyle} />}
          {content.environment && (
            <EnvironmentSection locale={locale}
              energizing={content.environment.energizing}
              draining={content.environment.draining}
              summary={content.environment.summary}
              emphasis={content.environment.emphasis}
              roles={content.environment.roles}
              roleNote={content.environment.roleNote}
            />
          )}
          {content.relating && <RelatingSection locale={locale} rows={content.relating} isLoggedIn={access.isLoggedIn} />}
          {content.love && <LoveSection locale={locale} items={content.love} />}
          {content.compatibility && (
            <CompatibilitySection locale={locale}
              good={content.compatibility.good}
              clash={content.compatibility.clash}
              isLoggedIn={access.isLoggedIn}
            />
          )}
          {content.wealth && (
            <WealthSection locale={locale}
              points={content.wealth.points}
              summary={content.wealth.summary}
              emphasis={content.wealth.emphasis}
            />
          )}
          {content.playbook && <PlaybookSection locale={locale} items={content.playbook} />}
        </>
      ) : (
        <LockedSections sections={paidSectionHeadings(locale)} isLoggedIn={access.isLoggedIn} profileId={profileId} />
      )}
    </>
  );
}
