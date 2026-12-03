import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Facebook, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandEmblem } from "@/components/brand/brand-emblem";
import { homeSections, siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-primary text-primary-foreground dark:bg-card dark:text-card-foreground">
      <div className="container grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-5">
          <BrandEmblem tone="light" className="w-36" />
          <p className="max-w-xs text-sm leading-relaxed opacity-80">{t("footer.about")}</p>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] opacity-70">
            {t("footer.explore")}
          </p>
          <ul className="space-y-2.5 text-sm">
            {homeSections.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/#${s.id}`}
                  className="opacity-85 transition-opacity hover:opacity-100 hover:underline"
                >
                  {t(s.labelKey)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/gallery" className="opacity-85 hover:opacity-100 hover:underline">
                {t("nav.gallery")}
              </Link>
            </li>
            <li>
              <Link to="/booking" className="opacity-85 hover:opacity-100 hover:underline">
                {t("nav.book")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] opacity-70">
            {t("footer.contact")}
          </p>
          <ul className="space-y-3 text-sm">
            <li>
              <a
                href={siteConfig.phone.href}
                className="inline-flex items-center gap-2.5 hover:underline"
              >
                <Phone className="size-4 opacity-70" /> {siteConfig.phone.display}
              </a>
            </li>
            <li>
              <a
                href={siteConfig.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 hover:underline"
              >
                <MessageCircle className="size-4 opacity-70" /> WhatsApp
              </a>
            </li>
            <li>
              <a
                href={siteConfig.facebook}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 hover:underline"
              >
                <Facebook className="size-4 opacity-70" /> Facebook
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-flex items-center gap-2.5 hover:underline"
              >
                <Mail className="size-4 opacity-70" /> {siteConfig.email}
              </a>
            </li>
            <li>
              <a
                href={siteConfig.maps.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-start gap-2.5 hover:underline"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 opacity-70" />
                <address className="not-italic">
                  {siteConfig.address.venue}
                  <br />
                  {siteConfig.address.street}, {siteConfig.address.postalCode}{" "}
                  {siteConfig.address.city}
                </address>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15 dark:border-border">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-xs opacity-75 sm:flex-row">
          <p>
            © {year} {siteConfig.name}
          </p>
          <a
            href={siteConfig.author.url}
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
          >
            {t("footer.madeBy")} {siteConfig.author.name}
          </a>
        </div>
      </div>
    </footer>
  );
}
