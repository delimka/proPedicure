import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/layout/page-header";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { BookingFlow } from "@/features/booking/booking-flow";

export default function BookingPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("booking.title"));
  return (
    <>
      <PageHeader eyebrow={t("booking.eyebrow")} title={t("booking.title")} description={t("booking.description")} />
      <div className="container py-10 sm:py-14">
        <BookingFlow />
      </div>
    </>
  );
}
