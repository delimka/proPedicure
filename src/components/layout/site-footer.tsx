import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { Facebook, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandEmblem } from "@/components/brand/brand-emblem";
import { useServiceContent } from "@/features/services/service-content";
import { SERVICE_PAGES, servicePath } from "@/features/services/service-pages";
import { homeSections, siteConfig } from "@/lib/site-config";

const heading = "mb-4 text-xs font-semibold uppercase tracking-[0.22em] opacity-70";
const divider = "border-t border-primary-foreground/15 pt-8 dark:border-border md:border-0 md:pt-0";

export function SiteFooter() {
  const { t } = useTranslation();
  const content = useServiceContent();
  const year = new Date().getFullYear();

  const contacts = [
    { icon: Phone, label: siteConfig.phone.display, href: siteConfig.phone.href },
    { icon: MessageCircle, label: "WhatsApp", href: siteConfig.whatsapp, external: true },
    { icon: Facebook, label: "Facebook", href: siteConfig.facebook, external: true },
    { icon: Mail, label: siteConfig.email, href: `mailto:${siteConfig.email}` },
  ];

  return (
    <footer className="mt-auto bg-primary text-primary-foreground dark:bg-card dark:text-card-foreground">
      <div className="container grid gap-8 py-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr] md:gap-12 md:py-16">
        <div className="flex flex-col items-center gap-5 text-center md:items-start md:text-left">
          <BrandEmblem tone="light" className="w-32 md:w-36" />
          <p className="max-w-xs text-sm leading-relaxed opacity-80">{t("footer.about")}</p>
          <div className="flex flex-wrap justify-center gap-2 md:justify-start">
            <a
              href={siteConfig.phone.href}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary-foreground px-5 text-sm font-semibold text-primary transition-opacity hover:opacity-90 dark:bg-primary dark:text-primary-foreground"
            >
              <Phone className="size-4" /> {t("footer.call")}
            </a>
            <a
              href={siteConfig.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-primary-foreground/35 px-5 text-sm font-semibold transition-colors hover:bg-primary-foreground/10 dark:border-border"
            >
              <MessageCircle className="size-4" /> WhatsApp
            </a>
          </div>
        </div>

        <nav className={divider} aria-label={t("footer.explore")}>
          <p className={heading}>{t("footer.explore")}</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid-cols-1 md:gap-y-2.5">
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
        </nav>

        <nav className={divider} aria-label={t("nav.services")}>
          <p className={heading}>{t("nav.services")}</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid-cols-1 md:gap-y-2.5">
            {SERVICE_PAGES.map((page) => (
              <li key={page.key}>
                <Link
                  to={servicePath(page)}
                  className="opacity-85 transition-opacity hover:opacity-100 hover:underline"
                >
                  {content(page.key).name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={divider}>
          <p className={heading}>{t("footer.contact")}</p>
          <ul className="space-y-3 text-sm">
            {contacts.map(({ icon: Icon, label, href, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="inline-flex items-center gap-3 hover:underline"
                >
                  <Icon className="size-4 shrink-0 opacity-70" /> {label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={siteConfig.maps.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-start gap-3 hover:underline"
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
        <div className="container flex flex-col items-center justify-between gap-1.5 py-6 text-center text-xs opacity-75 sm:flex-row sm:text-left">
          <p>
            © {year} {siteConfig.name}. {t("footer.rights")}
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
