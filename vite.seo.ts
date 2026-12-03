import type { Plugin } from "vite";
import et from "./src/messages/et.json";
import { languages } from "./src/i18n/languages";
import { DEFAULT_SERVICES } from "./src/features/services/catalog";
import { PUBLIC_PATHS } from "./src/features/services/service-pages";
import { localizePath } from "./src/lib/paths";
import { alternates, buildHead, pageUrl, serializeJsonLd } from "./src/lib/seo-head";

const PHONE = "+37258503977";
const FACEBOOK = "https://www.facebook.com/keila.terved.jalad/";

const AREA_SERVED = [
  ["City", "Keila"],
  ["AdministrativeArea", "Keila vald"],
  ["City", "Paldiski"],
  ["City", "Saue"],
  ["Place", "Laagri"],
  ["AdministrativeArea", "Harku vald"],
  ["AdministrativeArea", "Lääne-Harju vald"],
  ["AdministrativeArea", "Saue vald"],
  ["AdministrativeArea", "Harju maakond"],
] as const;

function structuredData(site: string) {
  const prices = DEFAULT_SERVICES.map((s) => s.price);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["NailSalon", "MedicalBusiness"],
        "@id": `${site}/#business`,
        name: "Keila Terved Jalad",
        description:
          "Pediküür ja meditsiiniline pediküür Keilas, Keila Ilukeskuses (Keskväljak 10): geellakk, diabeetilise jala hooldus, sissekasvanud küüne ja küüneseene ravi. Broneeri aeg internetis.",
        url: `${site}/`,
        logo: `${site}/icon-512.png`,
        image: `${site}/og-image.jpg`,
        telephone: PHONE,
        priceRange: `€${Math.min(...prices)}–€${Math.max(...prices)}`,
        currenciesAccepted: "EUR",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Keskväljak 10",
          postalCode: "76607",
          addressLocality: "Keila",
          addressRegion: "Harju maakond",
          addressCountry: "EE",
        },
        containedInPlace: { "@type": "Place", name: "Keila Ilukeskus" },
        hasMap:
          "https://www.google.com/maps/search/?api=1&query=Keila+Ilukeskus+Keskv%C3%A4ljak+10+Keila",
        areaServed: AREA_SERVED.map(([type, name]) => ({ "@type": type, name })),
        contactPoint: {
          "@type": "ContactPoint",
          telephone: PHONE,
          contactType: "customer service",
          availableLanguage: ["Estonian", "Russian", "English"],
        },
        sameAs: [FACEBOOK],
        potentialAction: {
          "@type": "ReserveAction",
          target: { "@type": "EntryPoint", urlTemplate: `${site}/booking` },
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Hinnakiri",
          itemListElement: DEFAULT_SERVICES.map((s) => ({
            "@type": "Offer",
            price: s.price,
            priceCurrency: "EUR",
            itemOffered: {
              "@type": "Service",
              name: s.name_et,
              alternateName: [s.name_ru, s.name_en],
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${site}/#website`,
        url: `${site}/`,
        name: "Keila Terved Jalad",
        inLanguage: languages.map((l) => l.code),
        publisher: { "@id": `${site}/#business` },
      },
    ],
  };
}

function sitemap(site: string) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = PUBLIC_PATHS.flatMap((path) =>
    languages.map(({ code }) =>
      [
        "  <url>",
        `    <loc>${pageUrl(site, localizePath(path, code))}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <priority>${path === "/" ? "1.0" : "0.8"}</priority>`,
        ...alternates(site, path).map(
          (a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}"/>`,
        ),
        "  </url>",
      ].join("\n"),
    ),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

function robots(site: string) {
  const privatePaths = ["/admin", "/login"].flatMap((path) =>
    languages.map((l) => `Disallow: ${localizePath(path, l.code)}`),
  );
  const lines = ["User-agent: *", "Allow: /", ...privatePaths, ""];
  if (site) lines.push(`Sitemap: ${site}/sitemap.xml`, "");
  return lines.join("\n");
}

export function seo(siteUrl: string): Plugin {
  const site = siteUrl.replace(/\/$/, "");
  return {
    name: "seo",
    transformIndexHtml(html, ctx) {
      const out = html
        .replaceAll("%SITE_URL%", site)
        .replace(
          "<!-- structured-data -->",
          `<script type="application/ld+json">${serializeJsonLd(structuredData(site))}</script>`,
        );
      // in a build the prerender step fills the head of every page
      if (!ctx.server) return out;
      const meta = {
        title: et.seo.home.title,
        description: et.seo.home.description,
        pathname: "/",
      };
      return out.replace("<!--app-head-->", buildHead(meta, site));
    },
    generateBundle() {
      if (!site)
        this.warn(
          "VITE_SITE_URL is not set: canonical links stay relative and no sitemap is generated.",
        );
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots(site) });
      if (site) this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap(site) });
    },
  };
}
