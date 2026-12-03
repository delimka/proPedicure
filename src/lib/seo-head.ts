import { languages, type LanguageCode } from "../i18n/languages";
import { localizePath, splitLanguage } from "./paths";

export type JsonLd = Record<string, unknown>;

export interface PageMeta {
  title: string;
  description: string;
  pathname: string;
  noindex?: boolean;
  jsonLd?: JsonLd[];
}

export const OG_LOCALES: Record<LanguageCode, string> = { et: "et_EE", en: "en_US", ru: "ru_RU" };

export const ROBOTS_INDEX = "index, follow, max-image-preview:large";
export const ROBOTS_NOINDEX = "noindex, nofollow";

export function pageUrl(site: string, pathname: string) {
  return `${site}${pathname === "/" ? "/" : pathname}`;
}

export function alternates(site: string, pathname: string) {
  const { path } = splitLanguage(pathname);
  return [
    ...languages.map((l) => ({
      hreflang: l.code,
      href: pageUrl(site, localizePath(path, l.code)),
    })),
    { hreflang: "x-default", href: pageUrl(site, path) },
  ];
}

const escapeAttr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const serializeJsonLd = (data: JsonLd) => JSON.stringify(data).replace(/</g, "\\u003c");

export function buildHead(meta: PageMeta, site: string): string {
  const { lang } = splitLanguage(meta.pathname);
  const url = pageUrl(site, meta.pathname);
  const tags = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...(meta.noindex
      ? []
      : alternates(site, meta.pathname).map(
          (a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`,
        )),
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:locale" content="${OG_LOCALES[lang]}" />`,
    ...languages
      .filter((l) => l.code !== lang)
      .map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALES[l.code]}" />`),
    ...(meta.jsonLd ?? []).map(
      (data) => `<script type="application/ld+json" data-page-ld>${serializeJsonLd(data)}</script>`,
    ),
  ];
  return tags.join("\n    ");
}

export function faqJsonLd(items: { q: string; a: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function breadcrumbJsonLd(site: string, crumbs: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: pageUrl(site, crumb.path),
    })),
  };
}

let serverMeta: PageMeta | null = null;

export const recordServerMeta = (meta: PageMeta) => {
  serverMeta = meta;
};

export const takeServerMeta = () => {
  const meta = serverMeta;
  serverMeta = null;
  return meta;
};
