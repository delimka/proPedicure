import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { ArrowRight, Clock } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { useServices } from "./api";
import { groupByCategory, localizedServiceName } from "./catalog";

export function PriceListSection() {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError } = useServices();
  const groups = groupByCategory(data ?? []);

  return (
    <section id="prices" className="section bg-muted/50" aria-busy={isLoading}>
      <div className="container">
        <SectionHeading
          eyebrow={t("prices.eyebrow")}
          title={t("prices.title")}
          description={t("prices.description")}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-[1.75rem] border bg-card p-7">
                  <Skeleton className="mb-6 h-7 w-1/2" />
                  {Array.from({ length: 4 }).map((__, j) => (
                    <Skeleton key={j} className="mb-4 h-5 w-full" />
                  ))}
                </div>
              ))
            : groups.map((group, index) => (
                <Reveal
                  key={group.category}
                  delay={index * 0.08}
                  className={
                    group.category === "medical"
                      ? "rounded-[1.75rem] bg-primary p-7 text-primary-foreground shadow-lift"
                      : "rounded-[1.75rem] border bg-card p-7 shadow-soft"
                  }
                >
                  <h3 className="mb-1 text-3xl font-semibold">
                    {t(`prices.categories.${group.category}`)}
                  </h3>
                  <p className="mb-6 text-sm opacity-75">
                    {t(`prices.categoryHints.${group.category}`)}
                  </p>
                  <ul
                    className={
                      group.category === "medical"
                        ? "divide-y divide-primary-foreground/15"
                        : "divide-y divide-border"
                    }
                  >
                    {group.services.map((service) => (
                      <li key={service.id} className="flex items-baseline gap-3 py-3.5">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium leading-snug">
                            {localizedServiceName(service, i18n.language)}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs opacity-65">
                            <Clock className="size-3" /> {service.duration_minutes}{" "}
                            {t("common.minutes")}
                          </p>
                        </div>
                        <span className="font-serif text-2xl font-semibold lining-nums tabular-nums">
                          {formatPrice(service.price, i18n.language)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
        </div>

        {isError ? (
          <p className="mt-6 text-center text-sm text-destructive">{t("prices.loadError")}</p>
        ) : null}

        <div className="mt-12 text-center">
          <Button asChild size="lg">
            <Link to="/booking">
              {t("prices.cta")} <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
