import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDeletePhoto, useGalleryFeed, useUploadPhotos, validateUpload, type Photo } from "./api";

export function GalleryAdmin() {
  const { t, i18n } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [toDelete, setToDelete] = useState<Photo | null>(null);
  const feed = useGalleryFeed();
  const upload = useUploadPhotos();
  const remove = useDeletePhoto();
  const photos = feed.data?.pages.flat() ?? [];

  function handleFiles(list: FileList | null) {
    if (!list?.length) return;
    const files = Array.from(list);
    const rejected = files.filter((f) => validateUpload(f));
    if (rejected.length) toast.error(t("admin.gallery.rejected", { count: rejected.length }));
    const accepted = files.filter((f) => !validateUpload(f));
    if (!accepted.length) return;
    upload.mutate(accepted, {
      onSuccess: () => toast.success(t("admin.gallery.uploaded", { count: accepted.length })),
      onError: (e) => toast.error(e.message),
    });
  }

  return (
    <div className="space-y-8">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-3 rounded-3xl border-2 border-dashed bg-card px-6 py-12 text-center transition-colors",
          dragging ? "border-primary bg-secondary" : "hover:border-primary/50",
        )}
      >
        <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
          {upload.isPending ? (
            <Loader2 className="size-6 animate-spin" />
          ) : (
            <UploadCloud className="size-6" />
          )}
        </span>
        <span className="font-semibold">
          {upload.isPending ? t("admin.gallery.uploading") : t("admin.gallery.drop")}
        </span>
        <span className="text-sm text-muted-foreground">{t("admin.gallery.limits")}</span>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          disabled={upload.isPending}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {feed.isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-2xl" />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <EmptyState icon={ImagePlus} title={t("gallery.empty")} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <li
              key={photo.id}
              className="group relative overflow-hidden rounded-2xl border bg-muted"
            >
              <img
                src={photo.image_url}
                alt=""
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-3 text-xs text-white">
                <span>{formatDateTime(photo.created_at, i18n.language)}</span>
                <Button
                  size="icon"
                  variant="destructive"
                  className="size-8"
                  onClick={() => setToDelete(photo)}
                  aria-label={t("common.delete")}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {feed.hasNextPage ? (
        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => void feed.fetchNextPage()}
            disabled={feed.isFetchingNextPage}
          >
            {feed.isFetchingNextPage ? <Loader2 className="animate-spin" /> : null}
            {t("common.loadMore")}
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={t("admin.gallery.deleteTitle")}
        description={t("admin.gallery.deleteText")}
        confirmLabel={t("common.delete")}
        pending={remove.isPending}
        onConfirm={() =>
          toDelete &&
          remove.mutate(toDelete, {
            onSuccess: () => {
              toast.success(t("admin.gallery.deleted"));
              setToDelete(null);
            },
            onError: (e) => toast.error(e.message),
          })
        }
      />
    </div>
  );
}
