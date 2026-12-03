import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import type { FaqItem } from "@/components/data-display/faq-list";
import type { ServicePageKey } from "./service-pages";

export interface ServicePageContent {
  name: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  sections: { title: string; text: string }[];
  steps: string[];
  faq: FaqItem[];
}

export function useServiceContent() {
  const { t } = useTranslation();
  return useCallback(
    (key: ServicePageKey) =>
      t(`servicePages.items.${key}`, { returnObjects: true }) as unknown as ServicePageContent,
    [t],
  );
}

export function useFaqItems(key: string) {
  const { t } = useTranslation();
  return t(key, { returnObjects: true }) as unknown as FaqItem[];
}
