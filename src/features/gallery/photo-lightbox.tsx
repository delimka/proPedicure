import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface PhotoLightboxProps {
  photos: { id: number | string; image_url: string }[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

export function PhotoLightbox({ photos, index, onIndexChange }: PhotoLightboxProps) {
  const { t } = useTranslation();
  const open = index !== null && Boolean(photos[index]);
  const hasPrev = index !== null && index > 0;
  const hasNext = index !== null && index < photos.length - 1;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && hasPrev) onIndexChange(index! - 1);
      if (e.key === "ArrowRight" && hasNext) onIndexChange(index! + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, hasPrev, hasNext, onIndexChange]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <DialogContent className="max-w-5xl border-none bg-transparent p-0 shadow-none [&>button]:bg-background/90 [&>button]:p-2 [&>button]:rounded-full">
        <DialogTitle className="sr-only">{t("gallery.viewer")}</DialogTitle>
        {open ? (
          <div className="relative">
            <img
              src={photos[index!].image_url}
              alt={t("gallery.photoAlt", { n: index! + 1 })}
              className="mx-auto max-h-[82vh] w-auto rounded-3xl object-contain"
            />
            <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
              <Button
                size="icon"
                variant="secondary"
                disabled={!hasPrev}
                onClick={() => onIndexChange(index! - 1)}
                aria-label={t("gallery.previous")}
              >
                <ChevronLeft />
              </Button>
              <Button
                size="icon"
                variant="secondary"
                disabled={!hasNext}
                onClick={() => onIndexChange(index! + 1)}
                aria-label={t("gallery.next")}
              >
                <ChevronRight />
              </Button>
            </div>
            <p className="mt-3 text-center text-sm text-white/80">
              {index! + 1} / {photos.length}
            </p>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
