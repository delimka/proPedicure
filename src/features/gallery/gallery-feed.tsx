import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ImageOff, Loader2 } from "lucide-react";
import { BackendNotice } from "@/components/feedback/backend-notice";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { env } from "@/lib/env";
import { GALLERY_PAGE_SIZE, useGalleryFeed } from "./api";
import { PhotoLightbox } from "./photo-lightbox";

export function GalleryFeed() {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useGalleryFeed();
  const [selected, setSelected] = useState<number | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const photos = data?.pages.flat() ?? [];

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !hasNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingNextPage) void fetchNextPage();
      },
      { rootMargin: "600px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (!env.isBackendConfigured) return <BackendNotice />;

  if (isLoading) {
    return (
      <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
        {Array.from({ length: GALLERY_PAGE_SIZE }).map((_, i) => (
          <Skeleton
            key={i}
            className="mb-4 w-full rounded-3xl"
            style={{ height: 180 + ((i * 53) % 140) }}
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={ImageOff}
        title={t("gallery.loadError")}
        action={
          <Button variant="outline" onClick={() => void refetch()}>
            {t("common.retry")}
          </Button>
        }
      />
    );
  }

  if (photos.length === 0) return <EmptyState icon={ImageOff} title={t("gallery.empty")} />;

  return (
    <>
      <ul className="columns-2 gap-4 md:columns-3 lg:columns-4">
        {photos.map((photo, i) => (
          <li key={photo.id} className="mb-4 break-inside-avoid">
            <button
              type="button"
              onClick={() => setSelected(i)}
              className="group block w-full overflow-hidden rounded-3xl bg-muted"
              aria-label={t("gallery.open", { n: i + 1 })}
            >
              <img
                src={photo.image_url}
                alt={t("gallery.photoAlt", { n: i + 1 })}
                loading="lazy"
                className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>
      <div ref={sentinel} className="flex justify-center py-8">
        {isFetchingNextPage ? <Loader2 className="size-6 animate-spin text-primary" /> : null}
      </div>
      <PhotoLightbox photos={photos} index={selected} onIndexChange={setSelected} />
    </>
  );
}
