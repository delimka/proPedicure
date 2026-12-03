import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAdminServices, useDeleteService } from "./api";
import { groupByCategory, localizedServiceName, type Service } from "./catalog";
import { ServiceEditorDialog } from "./service-editor-dialog";

export function ServicesAdmin() {
  const { t, i18n } = useTranslation();
  const services = useAdminServices();
  const remove = useDeleteService();
  const [editing, setEditing] = useState<Service | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Service | null>(null);

  const openEditor = (service: Service | null) => {
    setEditing(service);
    setEditorOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-muted-foreground">{t("admin.services.hint")}</p>
        <Button onClick={() => openEditor(null)}>
          <Plus /> {t("admin.services.add")}
        </Button>
      </div>

      {services.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : services.isError ? (
        <p className="text-destructive">{t("admin.loadError")}</p>
      ) : (
        groupByCategory(services.data ?? []).map((group) => (
          <section key={group.category}>
            <h2 className="mb-3 text-2xl font-semibold">
              {t(`prices.categories.${group.category}`)}
            </h2>
            <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-soft">
              {group.services.map((s) => (
                <li
                  key={s.id}
                  className={cn("flex items-center gap-4 px-5 py-4", !s.is_active && "opacity-60")}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {localizedServiceName(s, i18n.language)}{" "}
                      {!s.is_active ? (
                        <Badge variant="outline">{t("admin.services.hidden")}</Badge>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.duration_minutes} {t("common.minutes")} · ET: {s.name_et} · EN: {s.name_en}{" "}
                      · RU: {s.name_ru}
                    </p>
                  </div>
                  <span className="font-serif text-xl font-semibold lining-nums tabular-nums">
                    {formatPrice(s.price, i18n.language)}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditor(s)}
                    aria-label={t("admin.services.edit")}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:text-destructive"
                    onClick={() => setToDelete(s)}
                    aria-label={t("common.delete")}
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <ServiceEditorDialog open={editorOpen} onOpenChange={setEditorOpen} service={editing} />

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={t("admin.services.deleteTitle")}
        description={t("admin.services.deleteText")}
        confirmLabel={t("common.delete")}
        pending={remove.isPending}
        onConfirm={() =>
          toDelete &&
          remove.mutate(toDelete.id, {
            onSuccess: () => {
              toast.success(t("admin.services.deleted"));
              setToDelete(null);
            },
            onError: (e) => toast.error(e.message),
          })
        }
      />
    </div>
  );
}
