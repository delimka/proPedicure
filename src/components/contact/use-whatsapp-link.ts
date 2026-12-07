import { useTranslation } from "react-i18next";
import { siteConfig } from "@/lib/site-config";

export function useWhatsappLink() {
  const { t } = useTranslation();
  return `${siteConfig.whatsapp}?text=${encodeURIComponent(t("contact.whatsappDraft"))}`;
}
