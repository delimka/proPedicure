import { useTranslation } from "react-i18next";
import { ArrowUpRight } from "lucide-react";
import { FaqList } from "@/components/data-display/faq-list";
import { PageHeader } from "@/components/layout/page-header";
import { Reveal } from "@/components/motion/reveal";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { Link } from "@/components/navigation/localized-link";
import { useLocalePath } from "@/hooks/use-locale-path";
import { useSeo } from "@/hooks/use-seo";
import { useFaqItems, useServiceContent } from "@/features/services/service-content";
import { BookingBand } from "@/features/services/service-detail";
import { SERVICE_PAGES, SERVICES_HUB_PATH, servicePath } from "@/features/services/service-pages";
import { SERVICE_VISUALS } from "@/features/services/service-visuals";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo-head";
import { siteConfig } from "@/lib/site-config";

export default function ServicesPage() {
  const { t } = useTranslation();
  const content = useServiceContent();
  const localize = useLocalePath();
  const faq = useFaqItems("faq.items");

  useSeo({
    title: t("servicePages.hubMetaTitle"),
    description: t("servicePages.hubMetaDescription"),
    jsonLd: [
      breadcrumbJsonLd(siteConfig.url, [
        { name: t("servicePages.home"), path: localize("/") },
        { name: t("servicePages.hubEyebrow"), path: localize(SERVICES_HUB_PATH) },
      ]),
      faqJsonLd(faq),
    ],
  });

  return (
    <>
      <PageHeader
        eyebrow={t("servicePages.hubEyebrow")}
        title={t("servicePages.hubTitle")}
        description={t("servicePages.hubDescription")}
      >
        <Breadcrumbs
          items={[
            { label: t("servicePages.home"), to: "/" },
            { label: t("servicePages.hubEyebrow") },
          ]}
        />
      </PageHeader>

      <div className="container py-14 sm:py-20">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_PAGES.map((page, index) => {
            const c = content(page.key);
            const visual = SERVICE_VISUALS[page.key];
            return (
              <Reveal as="li" key={page.key} delay={(index % 3) * 0.07}>
                <Link
                  to={servicePath(page)}
                  className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border bg-card shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-muted">
                    <img
                      src={visual.image}
                      alt={c.name}
                      style={{ objectPosition: visual.focus }}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <h2 className="text-2xl font-semibold">{c.name}</h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {c.metaDescription}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      {t("servicePages.readMore")}
                      <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>

      <section className="section bg-muted/50">
        <div className="container max-w-3xl">
          <h2 className="text-center text-4xl font-semibold sm:text-5xl">{t("faq.title")}</h2>
          <FaqList items={faq} className="mt-10" />
        </div>
      </section>

      <div className="pt-20">
        <BookingBand />
      </div>
    </>
  );
}
