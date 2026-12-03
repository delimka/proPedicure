import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";

export function ContactSection() {
  const { t } = useTranslation();
  const channels = [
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
      href: siteConfig.whatsapp,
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
      </div>
    </section>
  );
}
