import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { currentLanguage } from "@/i18n/languages";
import { siteConfig } from "@/lib/site-config";

interface SeoOptions {
  title?: string;
  description?: string;
  noindex?: boolean;
}

const OG_LOCALES = { et: "et_EE", en: "en_US", ru: "ru_RU" } as const;

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

export function useSeo({ title, description, noindex = false }: SeoOptions = {}) {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const lang = currentLanguage(i18n.resolvedLanguage);

  useEffect(() => {
    const fullTitle = title ? `${title} · ${siteConfig.name}` : t("seo.home.title");
    const text = description ?? t("seo.home.description");
    const url = `${siteConfig.url}${pathname}${lang === "et" ? "" : `?lng=${lang}`}`;

    document.title = fullTitle;
    setMeta("name", "description", text);
    setMeta(
      "name",
      "robots",
      noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    );
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", text);
    setMeta("property", "og:url", url);
    setMeta("property", "og:locale", OG_LOCALES[lang]);
    setCanonical(url);
  }, [title, description, noindex, pathname, lang, t]);
}
