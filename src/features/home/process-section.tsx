import { useTranslation } from "react-i18next";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/layout/section-heading";

const steps = ["choose", "confirm", "visit"] as const;

export function ProcessSection() {
  const { t } = useTranslation();
  return (
    <section className="section border-y bg-card">
      <div className="container">
        <SectionHeading eyebrow={t("process.eyebrow")} title={t("process.title")} />
        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          <span
            aria-hidden
            className="absolute left-[16%] right-[16%] top-7 hidden border-t border-dashed border-primary/30 md:block"
          />
          {steps.map((step, i) => (
            <Reveal
              as="li"
              key={step}
              delay={i * 0.1}
              className="relative flex flex-col items-center text-center"
            >
              <span className="relative z-10 grid size-14 place-items-center rounded-full border bg-background font-serif text-2xl font-semibold text-primary shadow-soft">
                {i + 1}
              </span>
              <h3 className="mt-5 text-2xl font-semibold">{t(`process.steps.${step}.title`)}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                {t(`process.steps.${step}.text`)}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
