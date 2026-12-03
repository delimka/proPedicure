import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarCheck, HeartPulse, ShieldCheck, Sparkles } from "lucide-react";
import heroPhoto from "@/assets/photos/hero-pedicure.webp";
import { CallOrMessage } from "@/components/contact/call-or-message";
import { BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { skipEntrance } from "@/lib/prerendered";

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const { t } = useTranslation();
  const reduce = useReducedMotion() || skipEntrance;
  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease },
        };

  const highlights = [
    { icon: HeartPulse, label: t("hero.highlights.diabetic") },
    { icon: Sparkles, label: t("hero.highlights.nails") },
    { icon: ShieldCheck, label: t("hero.highlights.hygiene") },
  ];

  return (
    <section className="hero-wash relative -mt-[4.75rem] overflow-hidden pt-[4.75rem]">
      <div className="container grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div className="max-w-2xl">
          <h1>
            <motion.span {...fade(0)} className="eyebrow mb-5 block font-sans tracking-[0.22em]">
              {t("hero.eyebrow")}
            </motion.span>
            <motion.span
              {...fade(0.08)}
              className="block text-5xl font-semibold leading-[0.98] sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
            >
              {t("hero.titleLead")}{" "}
              <em className="font-medium text-primary">{t("hero.titleAccent")}</em>
            </motion.span>
          </h1>
          <motion.p
            {...fade(0.16)}
            className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
          >
            {t("hero.subtitle")}
          </motion.p>
          <motion.div {...fade(0.24)} className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/booking">
                {t("hero.primaryCta")} <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/#prices">{t("hero.secondaryCta")}</Link>
            </Button>
          </motion.div>
          <motion.div {...fade(0.28)}>
            <CallOrMessage className="mt-5" />
          </motion.div>
          <motion.ul {...fade(0.32)} className="mt-10 flex flex-wrap gap-x-6 gap-y-3">
            {highlights.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80"
              >
                <Icon className="size-4 text-primary" /> {label}
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.1, ease }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          <div className="arch relative aspect-[4/5] overflow-hidden border-[10px] border-card bg-muted shadow-lift">
            <img
              src={heroPhoto}
              alt={t("hero.imageAlt")}
              width={819}
              height={1024}
              className="size-full object-cover"
              {...{ fetchpriority: "high" }}
            />
          </div>

          <div className="absolute -left-4 bottom-10 flex items-center gap-3 rounded-2xl border bg-card/95 px-4 py-3 shadow-lift backdrop-blur sm:-left-10">
            <span className="grid size-10 place-items-center rounded-full bg-secondary text-primary">
              <CalendarCheck className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">{t("hero.cardTitle")}</p>
              <p className="text-xs text-muted-foreground">{t("hero.cardText")}</p>
            </div>
          </div>

          <div className="absolute -right-3 top-8 grid size-24 place-items-center rounded-full bg-primary text-primary-foreground shadow-lift ring-8 ring-background sm:-right-6 sm:size-28">
            <BrandMark weight="bold" className="size-14 sm:size-16" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
