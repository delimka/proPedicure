import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { splitLanguage } from "@/lib/paths";
import {
  OG_LOCALES,
  ROBOTS_INDEX,
  ROBOTS_NOINDEX,
  alternates,
  pageUrl,
  recordServerMeta,
  serializeJsonLd,
  type JsonLd,
  type PageMeta,
} from "@/lib/seo-head";
import { siteConfig } from "@/lib/site-config";

interface SeoOptions {
  title?: string;
  description?: string;
  noindex?: boolean;
  jsonLd?: JsonLd[];
}

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function applyMeta(meta: PageMeta) {
  const site = siteConfig.url;
  const url = pageUrl(site, meta.pathname);
  document.title = meta.title;
  setMeta("name", "description", meta.description);
  setMeta("name", "robots", meta.noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX);
  setMeta("property", "og:title", meta.title);
  setMeta("property", "og:description", meta.description);
  setMeta("property", "og:url", url);
  setMeta("property", "og:locale", OG_LOCALES[splitLanguage(meta.pathname).lang]);

  document.head
    .querySelectorAll(
      'link[rel="canonical"], link[rel="alternate"][hreflang], script[data-page-ld]',
    )
    .forEach((el) => el.remove());

  const canonical = document.createElement("link");
  canonical.rel = "canonical";
  canonical.href = url;
  document.head.appendChild(canonical);

  if (!meta.noindex) {
    for (const alt of alternates(site, meta.pathname)) {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = alt.hreflang;
      link.href = alt.href;
      document.head.appendChild(link);
    }
  }

  for (const data of meta.jsonLd ?? []) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.pageLd = "";
    script.textContent = serializeJsonLd(data);
    document.head.appendChild(script);
  }
}

export function useSeo({ title, description, noindex = false, jsonLd }: SeoOptions = {}) {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const meta: PageMeta = {
    title: title ? `${title} · ${siteConfig.name}` : t("seo.home.title"),
    description: description ?? t("seo.home.description"),
    pathname,
    noindex,
    jsonLd,
  };

  if (import.meta.env.SSR) recordServerMeta(meta);

  const key = JSON.stringify(meta);
  useEffect(() => {
    applyMeta(JSON.parse(key) as PageMeta);
  }, [key]);
}
