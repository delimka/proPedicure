import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/features/auth/form-field";
import { useSaveService } from "./api";
import { CATEGORY_ORDER, type Service } from "./catalog";

const schema = z.object({
  category: z.enum(["medical", "aesthetic", "therapy"]),
  name_et: z.string().trim().min(1, "auth.errors.required").max(120),
  name_en: z.string().trim().min(1, "auth.errors.required").max(120),
  name_ru: z.string().trim().min(1, "auth.errors.required").max(120),
  price: z.coerce.number().min(0, "admin.services.invalidNumber").max(9999),
  duration_minutes: z.coerce.number().int().min(5, "admin.services.invalidNumber").max(480),
  sort_order: z.coerce.number().int(),
  is_active: z.boolean(),
});
type Values = z.infer<typeof schema>;

const empty: Values = {
  category: "medical",
  name_et: "",
  name_en: "",
  name_ru: "",
  price: 0,
  duration_minutes: 60,
  sort_order: 0,
  is_active: true,
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
}

export function ServiceEditorDialog({ open, onOpenChange, service }: Props) {
  const { t } = useTranslation();
  const save = useSaveService();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: empty });
  const { errors } = form.formState;

  useEffect(() => {
    if (open) form.reset(service ? { ...service, price: Number(service.price) } : empty);
  }, [open, service, form]);

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(
      { id: service?.id, values },
      {
        onSuccess: () => {
          toast.success(t("admin.services.saved"));
          onOpenChange(false);
        },
        onError: (e) => toast.error(e.message),
      },
    ),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{service ? t("admin.services.edit") : t("admin.services.add")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <FormField id="svc-category" label={t("admin.services.category")}>
            <select
              id="svc-category"
              className="h-11 rounded-xl border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...form.register("category")}
            >
              {CATEGORY_ORDER.map((c) => (
                <option key={c} value={c}>
                  {t(`prices.categories.${c}`)}
                </option>
              ))}
            </select>
          </FormField>
          {(["name_et", "name_en", "name_ru"] as const).map((field) => (
            <FormField
              key={field}
              id={`svc-${field}`}
              label={t(`admin.services.${field}`)}
              error={errors[field]?.message}
            >
              <Input id={`svc-${field}`} {...form.register(field)} />
            </FormField>
          ))}
          <div className="grid grid-cols-3 gap-3">
            <FormField
              id="svc-price"
              label={t("admin.services.price")}
              error={errors.price?.message}
            >
              <Input id="svc-price" type="number" step="0.5" min={0} {...form.register("price")} />
            </FormField>
            <FormField
              id="svc-duration"
              label={t("admin.services.duration")}
              error={errors.duration_minutes?.message}
            >
              <Input
                id="svc-duration"
                type="number"
                step="5"
                min={5}
                {...form.register("duration_minutes")}
              />
            </FormField>
            <FormField id="svc-sort" label={t("admin.services.sort")}>
              <Input id="svc-sort" type="number" step="10" {...form.register("sort_order")} />
            </FormField>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <Checkbox
              checked={form.watch("is_active")}
              onCheckedChange={(v) => form.setValue("is_active", Boolean(v))}
            />
            {t("admin.services.active")}
          </label>
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <Loader2 className="animate-spin" /> : null}
              {t("common.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
