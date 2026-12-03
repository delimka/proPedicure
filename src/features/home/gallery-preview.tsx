import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import collage from "@/assets/photos/treatment-collage.jpg";
import result from "@/assets/photos/pedicure-result.jpg";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLatestPhotos } from "@/features/gallery/api";

export function GalleryPreview() {
  const { t } = useTranslation();
  const { data, isLoading } = useLatestPhotos(5);
  const photos = (data?.length ? data.map((p) => p.image_url) : [collage, result]).slice(0, 5);
  const mosaic = photos.length >= 5;
  const layout = mosaic ? ["md:col-span-2 md:row-span-2", "", "", "", ""] : [];

  return (
    <section className="section">
      <div className="container">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow={t("galleryPreview.eyebrow")}
            title={t("galleryPreview.title")}
            description={t("galleryPreview.description")}
          />
          <Button asChild variant="outline" size="lg">
            <Link to="/gallery">
              {t("galleryPreview.cta")} <ArrowRight />
            </Link>
          </Button>
        </div>

        <div
          className={
            mosaic || isLoading
              ? "mt-12 grid auto-rows-[180px] grid-cols-2 gap-4 sm:auto-rows-[220px] md:grid-cols-4"
              : "mt-12 grid auto-rows-[260px] gap-4 sm:grid-cols-2 md:auto-rows-[380px]"
          }
        >
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className={`rounded-3xl ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}
                />
              ))
            : photos.map((src, i) => (
                <Reveal
                  key={src}
                  delay={i * 0.06}
                  className={`overflow-hidden rounded-3xl bg-muted ${layout[i] ?? ""}`}
                >
                  <img
                    src={src}
                    alt={t("gallery.photoAlt", { n: i + 1 })}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </Reveal>
              ))}
        </div>
      </div>
    </section>
  );
}
