import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  ArrowUpRight,
  Droplets,
  Footprints,
  HeartPulse,
  Scissors,
  Sparkles,
} from "lucide-react";
import sagePedicure from "@/assets/photos/pedicure-sage.webp";
import heelCare from "@/assets/photos/heel-care.webp";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { SERVICES_HUB_PATH, servicePath, SERVICE_PAGES } from "@/features/services/service-pages";

const items = [
  { key: "classic", icon: Sparkles, span: "lg:col-span-3", image: sagePedicure, focus: "50% 62%" },
  { key: "medical", icon: Footprints, span: "lg:col-span-3", image: heelCare, focus: "50% 50%" },
  { key: "diabetic", icon: HeartPulse, span: "lg:col-span-2" },
  { key: "ingrown", icon: Scissors, span: "lg:col-span-2" },
  { key: "fungal", icon: Droplets, span: "sm:col-span-2 lg:col-span-2" },
] as const;

export function ServicesSection() {
  const { t } = useTranslation();

  return (
    <section id="services" className="section">
      <div className="container">
        <SectionHeading
          eyebrow={t("services.eyebrow")}
          title={t("services.title")}
          description={t("services.description")}
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {items.map(({ key, icon: Icon, span, ...rest }, index) => (
            <Reveal as="li" key={key} delay={index * 0.07} className={span}>
              <Link
                to={servicePath(SERVICE_PAGES.find((p) => p.key === key)!)}
                className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border bg-card p-7 shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                {"image" in rest ? (
                  <div className="-mx-7 -mt-7 mb-7 aspect-[16/9] overflow-hidden">
                    <img
                      src={rest.image}
                      style={{ objectPosition: rest.focus }}
                      alt={t(`services.items.${key}.title`)}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <span className="mb-8 grid size-14 place-items-center rounded-2xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-6" />
                  </span>
                )}
                <h3 className="text-2xl font-semibold">{t(`services.items.${key}.title`)}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {t(`services.items.${key}.text`)}
                </p>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  {t("servicePages.readMore")}
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
        <div className="mt-10 flex justify-center">
          <Button asChild variant="outline" size="lg">
            <Link to={SERVICES_HUB_PATH}>
              {t("services.all")} <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
