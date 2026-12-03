import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { groupByCategory, localizedServiceName, type Service } from "@/features/services/catalog";

interface ServicePickerProps {
  services: Service[] | undefined;
  loading?: boolean;
  value: number[];
  onChange: (ids: number[]) => void;
}

export function ServicePicker({ services, loading, value, onChange }: ServicePickerProps) {
  const { t, i18n } = useTranslation();

  if (loading) {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[4.25rem] rounded-2xl" />
        ))}
      </div>
    );
  }

  const toggle = (id: number) =>
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);

  return (
    <div className="space-y-6">
      {groupByCategory(services ?? []).map((group) => (
        <fieldset key={group.category}>
          <legend className="mb-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {t(`prices.categories.${group.category}`)}
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {group.services.map((service) => {
              const checked = value.includes(service.id);
              return (
                <label
                  key={service.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-2xl border bg-card p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    checked ? "border-primary bg-secondary/70" : "hover:border-primary/40",
                  )}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() => toggle(service.id)}
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-md border transition-colors",
                      checked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background",
                    )}
                  >
                    {checked ? <Check className="size-3.5" strokeWidth={3} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium leading-snug">
                      {localizedServiceName(service, i18n.language)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {service.duration_minutes} {t("common.minutes")}
                    </span>
                  </span>
                  <span className="font-serif text-lg font-semibold lining-nums tabular-nums">
                    {formatPrice(service.price, i18n.language)}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
