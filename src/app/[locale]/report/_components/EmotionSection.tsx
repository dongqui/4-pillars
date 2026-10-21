import type { Locale } from "@/i18n/locales";
import { SectionHeading } from "./SectionHeading";
import { CardGrid } from "./CardGrid";
import { InfoCard } from "./InfoCard";
import type { LabeledText } from "../_lib/report-content";

export function EmotionSection({ locale, items }: { locale: Locale; items: LabeledText[] }) {
  return (
    <section className="mt-[72px]">
      <SectionHeading locale={locale} section="emotion" />
      <CardGrid>
        {items.map((item) => (
          <InfoCard key={item.label} label={item.label}>
            {item.body}
          </InfoCard>
        ))}
      </CardGrid>
    </section>
  );
}
