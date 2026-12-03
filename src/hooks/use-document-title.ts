import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${siteConfig.name}` : `${siteConfig.name} — ${siteConfig.tagline}`;
  }, [title]);
}
