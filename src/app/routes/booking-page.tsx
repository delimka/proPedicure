import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/layout/page-header";
import { useSeo } from "@/hooks/use-seo";
import { siteConfig } from "@/lib/site-config";
import { BookingByPhone } from "@/features/booking/booking-by-phone";
import { BookingFlow } from "@/features/booking/booking-flow";

export default function BookingPage() {
  const { t } = useTranslation();
  useSeo({ title: t("seo.booking.title"), description: t("seo.booking.description") });
  const online = siteConfig.onlineBooking;
  return (
    <>
      <PageHeader
        eyebrow={online ? t("booking.eyebrow") : t("booking.byPhone.eyebrow")}
        title={t("booking.title")}
        description={online ? t("booking.description") : t("booking.byPhone.description")}
      />
      <div className="container py-10 sm:py-14">
        {online ? <BookingFlow /> : <BookingByPhone />}
      </div>
    </>
  );
}
