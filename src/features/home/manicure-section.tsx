import { useTranslation } from "react-i18next";
import { MessageCircle, Phone } from "lucide-react";
import manicure from "@/assets/photos/manicure.webp";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";

export function ManicureSection() {
  const { t } = useTranslation();
  return (
    <section className="py-16 sm:py-20">
      <div className="container">
        <Reveal className="grid overflow-hidden rounded-[2rem] border bg-card shadow-soft md:grid-cols-[0.9fr_1.1fr]">
          <img
            src={manicure}
            alt={t("manicure.imageAlt")}
            width={1100}
            height={733}
            loading="lazy"
            decoding="async"
            className="aspect-[3/2] size-full object-cover md:aspect-auto"
          />
          <div className="flex flex-col justify-center gap-4 p-8 sm:p-12">
            <p className="eyebrow">{t("manicure.eyebrow")}</p>
            <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">
              {t("manicure.title")}
            </h2>
            <p className="leading-relaxed text-muted-foreground">{t("manicure.text")}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <a href={siteConfig.phone.href}>
                  <Phone /> {t("contact.callNow")}
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={siteConfig.whatsapp} target="_blank" rel="noreferrer">
                  <MessageCircle /> WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
