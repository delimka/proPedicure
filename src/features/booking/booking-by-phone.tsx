import { useTranslation } from "react-i18next";
import { MessageCircle, MessageSquareText, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { useWhatsappLink } from "@/components/contact/use-whatsapp-link";

export function BookingByPhone() {
  const { t } = useTranslation();
  const whatsapp = useWhatsappLink();
  const channels = [
    { icon: Phone, label: t("booking.byPhone.call"), href: siteConfig.phone.href },
    { icon: MessageSquareText, label: t("booking.byPhone.sms"), href: siteConfig.sms },
    {
      icon: MessageCircle,
      label: t("booking.byPhone.whatsapp"),
      href: whatsapp,
      external: true,
    },
  ];

  return (
    <section className="mx-auto max-w-2xl rounded-[1.75rem] border bg-card p-6 text-center shadow-soft sm:p-10">
      <a
        href={siteConfig.phone.href}
        className="text-3xl font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline sm:text-4xl"
      >
        {siteConfig.phone.display}
      </a>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {channels.map(({ icon: Icon, label, href, external }, index) => (
          <Button key={href} asChild size="lg" variant={index === 0 ? "default" : "outline"}>
            <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
              <Icon /> {label}
            </a>
          </Button>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">{t("booking.byPhone.hint")}</p>
    </section>
  );
}
