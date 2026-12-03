import type { Plugin } from "vite";
import { DEFAULT_SERVICES } from "./src/features/services/catalog";

const PAGES = ["/", "/booking", "/gallery"];
const LANGUAGES = ["et", "en", "ru"] as const;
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

const localized = (url: string, lang: string) => (lang === "et" ? url : `${url}?lng=${lang}`);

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
        inLanguage: [...LANGUAGES],
        publisher: { "@id": `${site}/#business` },
      },
    ],
  };
}

function sitemap(site: string) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = PAGES.flatMap((page) =>
    LANGUAGES.map((lang) => {
      const alternates = LANGUAGES.map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${alt}" href="${localized(site + page, alt)}"/>`,
      ).join("\n");
      return [
        "  <url>",
        `    <loc>${localized(site + page, lang).replace("&", "&amp;")}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <priority>${page === "/" ? "1.0" : "0.8"}</priority>`,
        alternates,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${site + page}"/>`,
        "  </url>",
      ].join("\n");
    }),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

export function seo(siteUrl: string): Plugin {
  const site = siteUrl.replace(/\/$/, "");
  return {
    name: "seo",
    transformIndexHtml(html) {
      const json = JSON.stringify(structuredData(site)).replace(/</g, "\u003c");
      return html
        .replaceAll("%SITE_URL%", site)
        .replace("<!-- structured-data -->", `<script type="application/ld+json">${json}</script>`);
    },
    generateBundle() {
      if (!site)
        this.warn(
          "VITE_SITE_URL is not set: canonical links stay relative and no sitemap is generated.",
        );
      const robots = ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /login", ""];
      if (site) robots.push(`Sitemap: ${site}/sitemap.xml`, "");
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots.join("\n") });
      if (site) this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap(site) });
    },
  };
}
