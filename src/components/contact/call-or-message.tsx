import { useTranslation } from "react-i18next";
import { MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { useWhatsappLink } from "@/components/contact/use-whatsapp-link";
import { cn } from "@/lib/utils";

export function CallOrMessage({ className, compact }: { className?: string; compact?: boolean }) {
  const { t } = useTranslation();
  const whatsapp = useWhatsappLink();
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground",
        className,
      )}
    >
      {!compact && <span>{t("contact.orCall")}</span>}
      <a
        href={siteConfig.phone.href}
        className="inline-flex items-center gap-1.5 font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
      >
        <Phone className="size-4 text-primary" /> {siteConfig.phone.display}
      </a>
      <a
        href={whatsapp}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
      >
        <MessageCircle className="size-4 text-primary" /> WhatsApp
      </a>
    </p>
  );
}
