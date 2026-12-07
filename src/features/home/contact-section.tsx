import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { ArrowRight, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { useWhatsappLink } from "@/components/contact/use-whatsapp-link";

export function ContactSection() {
  const { t } = useTranslation();
  const whatsapp = useWhatsappLink();
  const channels = [
    {
      icon: MapPin,
      label: t("contact.address"),
      value: `${siteConfig.address.venue}, ${siteConfig.address.street}`,
      href: siteConfig.maps.link,
      external: true,
    },
    {
      icon: Phone,
      label: t("contact.call"),
      value: siteConfig.phone.display,
      href: siteConfig.phone.href,
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: t("contact.whatsappValue"),
      href: whatsapp,
      external: true,
    },
    {
      icon: Mail,
      label: t("contact.email"),
      value: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
    },
  ];

  return (
    <section id="contact" className="section">
      <div className="container">
        <Reveal className="relative overflow-hidden rounded-[2.25rem] bg-primary px-6 py-14 text-primary-foreground shadow-lift sm:px-12 lg:px-16">
          <BrandMark className="pointer-events-none absolute -bottom-24 -left-20 size-[22rem] opacity-[0.06]" />
          <div className="relative grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] opacity-75">
                {t("contact.eyebrow")}
              </p>
              <h2 className="text-4xl font-semibold leading-[1.05] sm:text-5xl">
                {t("contact.title")}
              </h2>
              <p className="max-w-md text-lg opacity-80">{t("contact.description")}</p>
              <Button asChild size="lg" variant="secondary" className="mt-2">
                <Link to="/booking">
                  {t("contact.cta")} <ArrowRight />
                </Link>
              </Button>
            </div>
            <ul className="grid gap-3">
              {channels.map(({ icon: Icon, label, value, href, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="flex items-center gap-4 rounded-2xl bg-primary-foreground/10 p-4 transition-colors hover:bg-primary-foreground/15"
                  >
                    <span className="grid size-11 place-items-center rounded-full bg-primary-foreground text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-xs uppercase tracking-wider opacity-70">
                        {label}
                      </span>
                      <span className="block text-lg font-semibold">{value}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal className="mt-6 grid gap-6 overflow-hidden rounded-[2.25rem] border bg-card shadow-soft lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4 p-8 sm:p-10">
            <p className="eyebrow">{t("contact.findEyebrow")}</p>
            <h3 className="text-3xl font-semibold sm:text-4xl">{t("contact.findTitle")}</h3>
            <address className="not-italic">
              <p className="text-lg font-semibold">{siteConfig.address.venue}</p>
              <p className="text-muted-foreground">
                {siteConfig.address.street}, {siteConfig.address.postalCode}{" "}
                {siteConfig.address.city}
              </p>
            </address>
            <p className="leading-relaxed text-muted-foreground">{t("contact.findText")}</p>
            <Button asChild variant="outline">
              <a href={siteConfig.maps.link} target="_blank" rel="noreferrer">
                {t("contact.openMap")} <ExternalLink />
              </a>
            </Button>
          </div>
          <iframe
            title={t("contact.mapTitle")}
            src={siteConfig.maps.embed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-80 w-full border-0 lg:h-full lg:min-h-96"
          />
        </Reveal>
      </div>
    </section>
  );
}
