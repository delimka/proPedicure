import { useRef, type CSSProperties } from "react";
import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { ArrowRight, CalendarCheck, HeartPulse, ShieldCheck, Sparkles } from "lucide-react";
import heroPhoto from "@/assets/photos/hero-pedicure.webp";
import { CallOrMessage } from "@/components/contact/call-or-message";
import { BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { HeroFootDrawing } from "./hero-foot-drawing";
import { HeroHeadline } from "./hero-headline";
import { useHeroParallax } from "./use-hero-parallax";
import "./hero-entrance.css";

const prerenderedAnimation =
  typeof document === "undefined"
    ? undefined
    : document.querySelector(".hero-title-underline path")?.getAnimations()[0];
const entranceTime =
  typeof prerenderedAnimation?.startTime === "number" &&
  typeof document.timeline.currentTime === "number"
    ? document.timeline.currentTime - prerenderedAnimation.startTime
    : prerenderedAnimation?.currentTime;
const entranceOffset = typeof entranceTime === "number" ? Math.max(0, entranceTime) / 1000 : 0;

export function HeroSection() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  useHeroParallax(section);
  const highlights = [
    { icon: HeartPulse, label: t("hero.highlights.diabetic") },
    { icon: Sparkles, label: t("hero.highlights.nails") },
    { icon: ShieldCheck, label: t("hero.highlights.hygiene") },
  ];

  return (
    <section
      ref={section}
      className="hero-opening hero-wash relative -mt-[4.75rem] overflow-hidden pt-[4.75rem]"
      style={{ "--hero-offset": `${entranceOffset}s` } as CSSProperties}
    >
      <div className="container relative grid items-center gap-14 py-10 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div className="max-w-2xl">
          <div className="eyebrow mb-5 flex items-center gap-4 font-sans tracking-[0.22em]">
            <HeroFootDrawing className="h-32 w-[6.22rem] shrink-0 text-primary sm:h-40 sm:w-[7.78rem]" />
            <span>{t("hero.eyebrow")}</span>
          </div>
          <HeroHeadline lead={t("hero.titleLead")} accent={t("hero.titleAccent")} />
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground sm:mt-6">
            {t("hero.subtitle")}
          </p>
          <div className="mt-7 flex flex-wrap gap-3 sm:mt-9">
            <Button asChild size="lg">
              <Link to="/booking">
                {t("hero.primaryCta")} <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/#prices">{t("hero.secondaryCta")}</Link>
            </Button>
          </div>
          <CallOrMessage compact className="mt-5" />
          <ul className="mt-10 hidden flex-wrap gap-x-6 gap-y-3 sm:flex">
            {highlights.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80"
              >
                <Icon className="size-4 text-primary" /> {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="hero-photo arch relative aspect-[4/5] overflow-hidden border-[10px] border-card bg-muted shadow-lift">
            <div data-depth="6" className="absolute inset-0 lg:-top-[8%] lg:h-[116%]">
              <img
                src={heroPhoto}
                alt={t("hero.imageAlt")}
                width={819}
                height={1024}
                className="size-full object-cover"
                {...{ fetchpriority: "high" }}
              />
            </div>
          </div>

          <div data-depth="-90" className="absolute -left-4 bottom-10 sm:-left-10">
            <div
              className="hero-float flex items-center gap-3 rounded-2xl border bg-card/95 px-4 py-3 shadow-lift backdrop-blur"
              style={{ "--float-delay": "1.25s" } as CSSProperties}
            >
              <span className="grid size-10 place-items-center rounded-full bg-secondary text-primary">
                <CalendarCheck className="size-5" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">{t("hero.cardTitle")}</p>
                <p className="text-xs text-muted-foreground">{t("hero.cardText")}</p>
              </div>
            </div>
          </div>

          <div data-depth="-35" className="absolute -right-3 top-8 sm:-right-6">
            <div
              className="hero-float grid size-24 place-items-center rounded-full bg-primary text-primary-foreground shadow-lift ring-8 ring-background sm:size-28"
              style={{ "--float-delay": "0.95s" } as CSSProperties}
            >
              <BrandMark weight="bold" className="size-14 sm:size-16" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
