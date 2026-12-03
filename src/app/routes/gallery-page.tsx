import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/layout/page-header";
import { useSeo } from "@/hooks/use-seo";
import { GalleryFeed } from "@/features/gallery/gallery-feed";

export default function GalleryPage() {
  const { t } = useTranslation();
  useSeo({ title: t("seo.gallery.title"), description: t("seo.gallery.description") });
  return (
    <>
      <PageHeader
        eyebrow={t("gallery.eyebrow")}
        title={t("gallery.title")}
        description={t("gallery.description")}
      />
      <div className="container py-12">
        <GalleryFeed />
      </div>
    </>
  );
}
