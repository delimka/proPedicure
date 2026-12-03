import { useTranslation } from "react-i18next";
import { FaqList } from "@/components/data-display/faq-list";
import { SectionHeading } from "@/components/layout/section-heading";
import { useFaqItems } from "@/features/services/service-content";

export function FaqSection() {
  const { t } = useTranslation();
  const items = useFaqItems("faq.items");
  return (
    <section id="faq" className="section">
      <div className="container max-w-3xl">
        <SectionHeading eyebrow={t("faq.eyebrow")} title={t("faq.title")} />
        <FaqList items={items} className="mt-12" />
      </div>
    </section>
  );
}
