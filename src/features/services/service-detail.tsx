import { useTranslation } from "react-i18next";
import { ArrowRight, ArrowUpRight, Clock, Phone } from "lucide-react";
import { CallOrMessage } from "@/components/contact/call-or-message";
import { FaqList } from "@/components/data-display/faq-list";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { Reveal } from "@/components/motion/reveal";
import { Link } from "@/components/navigation/localized-link";
import { Button } from "@/components/ui/button";
import { useLocalePath } from "@/hooks/use-locale-path";
import { useSeo } from "@/hooks/use-seo";
import { formatPrice } from "@/lib/format";
import { breadcrumbJsonLd, faqJsonLd, pageUrl } from "@/lib/seo-head";
import { siteConfig } from "@/lib/site-config";
import { useServices } from "./api";
import { localizedServiceName } from "./catalog";
import { useServiceContent } from "./service-content";
import { SERVICE_PAGES, SERVICES_HUB_PATH, servicePath, type ServicePage } from "./service-pages";
import { SERVICE_VISUALS } from "./service-visuals";

export function ServiceDetail({ page }: { page: ServicePage }) {
  const { t, i18n } = useTranslation();
  const content = useServiceContent();
  const localize = useLocalePath();
  const c = content(page.key);
  const visual = SERVICE_VISUALS[page.key];
  const { data } = useServices();
  const names: readonly string[] = page.prices;
  const prices = (data ?? [])
    .filter((s) => names.includes(s.name_et))
    .sort((a, b) => names.indexOf(a.name_et) - names.indexOf(b.name_et));
  const site = siteConfig.url;
  const url = pageUrl(site, localize(servicePath(page)));

  useSeo({
    title: c.metaTitle,
    description: c.metaDescription,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Service",
        name: c.name,
        serviceType: c.name,
        description: c.metaDescription,
        url,
        image: `${site}${visual.image}`,
        provider: { "@id": `${site}/#business` },
        areaServed: { "@type": "City", name: "Keila" },
        ...(prices.length
          ? {
              offers: prices.map((s) => ({
                "@type": "Offer",
                name: localizedServiceName(s, i18n.language),
                price: s.price,
                priceCurrency: "EUR",
              })),
            }
          : {}),
      },
      breadcrumbJsonLd(site, [
        { name: t("servicePages.home"), path: localize("/") },
        { name: t("servicePages.hubEyebrow"), path: localize(SERVICES_HUB_PATH) },
        { name: c.name, path: localize(servicePath(page)) },
      ]),
      faqJsonLd(c.faq),
    ],
  });

  return (
    <article>
      <header className="surface-wash border-b">
        <div className="container grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
          <div>
            <Breadcrumbs
              items={[
                { label: t("servicePages.home"), to: "/" },
                { label: t("servicePages.hubEyebrow"), to: SERVICES_HUB_PATH },
                { label: c.name },
              ]}
            />
            <h1 className="mt-6 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              {c.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {c.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/booking">
                  {t("servicePages.ctaTitle")} <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/#prices">{t("servicePages.allPrices")}</Link>
              </Button>
            </div>
            <CallOrMessage className="mt-5" />
          </div>
          <div className="arch mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden border-[10px] border-card bg-muted shadow-lift lg:max-w-none">
            <img
              src={visual.image}
              alt={c.title}
              style={{ objectPosition: visual.focus }}
              className="size-full object-cover"
              decoding="async"
            />
          </div>
        </div>
      </header>

      <div className="container grid gap-12 py-14 sm:py-20 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="space-y-10">
          {c.sections.map((section) => (
            <Reveal key={section.title} as="section" className="space-y-3">
              <h2 className="text-3xl font-semibold sm:text-4xl">{section.title}</h2>
              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                {section.text}
              </p>
            </Reveal>
          ))}
          {page.key !== "classic" ? (
            <p className="text-sm italic text-muted-foreground">{t("servicePages.medicalNote")}</p>
          ) : null}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-[1.75rem] border bg-card p-7 shadow-soft">
            <h2 className="text-2xl font-semibold">{t("servicePages.stepsTitle")}</h2>
            <ol className="mt-5 space-y-4">
              {c.steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm leading-relaxed">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary font-serif text-base font-semibold text-primary">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {prices.length ? (
            <section className="rounded-[1.75rem] border bg-card p-7 shadow-soft">
              <h2 className="text-2xl font-semibold">{t("servicePages.pricesTitle")}</h2>
              <ul className="mt-4 divide-y">
                {prices.map((s) => (
                  <li key={s.id} className="flex items-baseline justify-between gap-4 py-3">
                    <span>
                      <span className="font-medium">{localizedServiceName(s, i18n.language)}</span>
                      <span className="ml-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" /> {s.duration_minutes} {t("common.minutes")}
                      </span>
                    </span>
                    <span className="font-serif text-xl font-semibold text-primary">
                      {formatPrice(s.price, i18n.language)}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                to="/#prices"
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                {t("servicePages.allPrices")} <ArrowRight className="size-4" />
              </Link>
            </section>
          ) : null}
        </aside>
      </div>

      <section className="section bg-muted/50">
        <div className="container max-w-3xl">
          <h2 className="text-center text-4xl font-semibold sm:text-5xl">
            {t("servicePages.faqTitle")}
          </h2>
          <FaqList items={c.faq} className="mt-10" />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="text-3xl font-semibold sm:text-4xl">{t("servicePages.related")}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SERVICE_PAGES.filter((other) => other.key !== page.key).map((other) => {
              const Icon = SERVICE_VISUALS[other.key].icon;
              return (
                <li key={other.key}>
                  <Link
                    to={servicePath(other)}
                    className="group flex h-full items-center gap-3 rounded-2xl border bg-card p-4 font-medium shadow-soft transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="flex-1">{content(other.key).name}</span>
                    <ArrowUpRight className="size-4 text-primary opacity-60 group-hover:opacity-100" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <BookingBand />
    </article>
  );
}

export function BookingBand() {
  const { t } = useTranslation();
  return (
    <section className="pb-20">
      <div className="container">
        <div className="flex flex-col items-start gap-6 rounded-[2rem] bg-primary p-8 text-primary-foreground sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-2">
            <h2 className="text-3xl font-semibold sm:text-4xl">{t("servicePages.ctaTitle")}</h2>
            <p className="opacity-85">{t("servicePages.ctaText")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link to="/booking">
                {t("nav.book")} <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <a href={siteConfig.phone.href}>
                <Phone /> {siteConfig.phone.display}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
