import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/layout/page-header";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { GalleryFeed } from "@/features/gallery/gallery-feed";

export default function GalleryPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("nav.gallery"));
  return (
    <>
      <PageHeader eyebrow={t("gallery.eyebrow")} title={t("gallery.title")} description={t("gallery.description")} />
      <div className="container py-12">
        <GalleryFeed />
      </div>
    </>
  );
}
