import { useTranslation } from "react-i18next";
import { Check, ChevronRight, MessageCircle, MessageSquareText, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { useWhatsappLink } from "@/components/contact/use-whatsapp-link";

export function BookingByPhone() {
  const { t } = useTranslation();
  const whatsapp = useWhatsappLink();
  const channels = [
    {
      icon: Phone,
      label: t("booking.byPhone.call"),
      value: siteConfig.phone.display,
      href: siteConfig.phone.href,
      primary: true,
    },
    {
      icon: MessageSquareText,
      label: t("booking.byPhone.sms"),
      value: t("booking.byPhone.smsValue"),
      href: siteConfig.sms,
    },
    {
      icon: MessageCircle,
      label: t("booking.byPhone.whatsapp"),
      value: t("booking.byPhone.whatsappValue"),
      href: whatsapp,
      external: true,
    },
  ];
  const points = [t("booking.byPhone.problem"), t("booking.byPhone.days")];

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1fr_1.15fr] md:items-stretch">
      <ul className="grid gap-3 md:order-last">
        {channels.map(({ icon: Icon, label, value, href, external, primary }) => (
          <li key={href}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              className={cn(
                "group flex h-full items-center gap-4 rounded-2xl border p-4 shadow-soft transition-colors sm:p-5",
                primary
                  ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-card hover:border-primary/40 hover:bg-secondary/40",
              )}
            >
              <span
                className={cn(
                  "grid size-12 shrink-0 place-items-center rounded-full",
                  primary ? "bg-primary-foreground text-primary" : "bg-secondary text-primary",
                )}
              >
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-lg font-semibold">{label}</span>
                <span
                  className={cn(
                    "mt-1 block text-sm",
                    primary ? "text-primary-foreground/80" : "text-muted-foreground",
                  )}
                >
                  {value}
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5" />
            </a>
          </li>
        ))}
      </ul>

      <section className="flex flex-col rounded-[1.75rem] border bg-card p-6 shadow-soft sm:p-8">
        <p className="eyebrow">{t("booking.byPhone.writeTitle")}</p>
        <ul className="mt-5 flex-1 space-y-4">
          {points.map((point) => (
            <li key={point} className="flex gap-3">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                <Check className="size-3.5" />
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t pt-5 text-sm text-muted-foreground">
          {t("booking.byPhone.reply")}
        </p>
      </section>
    </div>
  );
}
