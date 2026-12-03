import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import aboutPhoto from "@/assets/photos/medical-pedicure.webp";
import { Reveal } from "@/components/motion/reveal";

export function AboutSection() {
  const { t } = useTranslation();
  const points = [
    t("about.points.individual"),
    t("about.points.medical"),
    t("about.points.comfort"),
  ];

  return (
    <section id="about" className="section">
      <div className="container grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative overflow-hidden rounded-[2rem] shadow-lift">
            <img
              src={aboutPhoto}
              alt={t("about.imageAlt")}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 right-6 rounded-2xl bg-accent px-6 py-4 text-accent-foreground shadow-soft">
            <p className="font-serif text-xl italic">{t("about.quote")}</p>
          </div>
        </Reveal>

        <Reveal className="order-1 space-y-6 lg:order-2" delay={0.1}>
          <p className="eyebrow">{t("about.eyebrow")}</p>
          <h2 className="text-4xl font-semibold leading-[1.05] sm:text-5xl">{t("about.title")}</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">{t("about.body")}</p>
          <ul className="space-y-3 pt-2">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
