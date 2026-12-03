import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLatestPhotos } from "@/features/gallery/api";
import { PhotoLightbox } from "@/features/gallery/photo-lightbox";

const PHOTO_COUNT = 10;
const slideClass =
  "aspect-[4/5] shrink-0 basis-[78%] snap-start sm:basis-[45%] lg:basis-[calc((100%-3rem)/4)]";

export function GalleryPreview() {
  const { t } = useTranslation();
  const { data, isLoading } = useLatestPhotos(PHOTO_COUNT);
  const photos = data ?? [];
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState({ start: 0, size: 1 });
  const [open, setOpen] = useState<number | null>(null);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress({
      start: max > 0 ? el.scrollLeft / el.scrollWidth : 0,
      size: el.scrollWidth > 0 ? el.clientWidth / el.scrollWidth : 1,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, photos.length]);

  const scrollBy = (direction: 1 | -1) => {
    const el = track.current;
    if (el) {
      el.scrollBy({
        left: direction * el.clientWidth * 0.9,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  };

  if (!isLoading && photos.length === 0) return null;

  const atStart = progress.start <= 0.001;
  const atEnd = progress.start + progress.size >= 0.999;

  return (
    <section className="section overflow-hidden" aria-busy={isLoading}>
      <div className="container">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow={t("galleryPreview.eyebrow")}
            title={t("galleryPreview.title")}
            description={t("galleryPreview.description")}
          />
          <Button asChild variant="outline" size="lg" className="shrink-0">
            <Link to="/gallery">
              {t("galleryPreview.cta")} <ArrowRight />
            </Link>
          </Button>
        </div>

        <div
          ref={track}
          onScroll={measure}
          className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className={`rounded-3xl ${slideClass}`} />
              ))
            : photos.map((photo, i) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={t("gallery.open", { n: i + 1 })}
                  className={`group overflow-hidden rounded-3xl bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${slideClass}`}
                >
                  <img
                    src={photo.image_url}
                    alt={t("gallery.photoAlt", { n: i + 1 })}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </button>
              ))}
        </div>

        <div className="mt-6 flex items-center gap-4 sm:gap-6">
          {!atStart || !atEnd ? (
            <div
              className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-border"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-primary transition-[margin] duration-150"
                style={{ width: `${progress.size * 100}%`, marginLeft: `${progress.start * 100}%` }}
              />
            </div>
          ) : null}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="size-12 [&_svg]:size-5"
              onClick={() => scrollBy(-1)}
              disabled={isLoading || atStart}
              aria-label={t("gallery.previous")}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-12 [&_svg]:size-5"
              onClick={() => scrollBy(1)}
              disabled={isLoading || atEnd}
              aria-label={t("gallery.next")}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      <PhotoLightbox photos={photos} index={open} onIndexChange={setOpen} />
    </section>
  );
}
