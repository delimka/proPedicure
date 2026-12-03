import { useTranslation } from "react-i18next";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { SlotStatus } from "./schedule";

interface TimeSlotPickerProps {
  slots: { time: string; status: SlotStatus }[];
  value: string;
  onChange: (time: string) => void;
  loading?: boolean;
}

export function TimeSlotPicker({ slots, value, onChange, loading }: TimeSlotPickerProps) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5">
        {slots.map((s) => (
          <Skeleton key={s.time} className="h-12 rounded-xl" />
        ))}
      </div>
    );
  }

  const freeCount = slots.filter((s) => s.status === "free").length;

  return (
    <div className="space-y-3">
      <div
        role="radiogroup"
        aria-label={t("booking.steps.time")}
        className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5"
      >
        {slots.map(({ time, status }) => {
          const selected = value === time && status === "free";
          return (
            <button
              key={time}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={status !== "free"}
              onClick={() => onChange(time)}
              title={status === "free" ? undefined : t(`booking.slot.${status}`)}
              className={cn(
                "h-12 rounded-xl border text-sm font-semibold lining-nums tabular-nums transition-colors",
                status === "free" && "bg-card hover:border-primary hover:bg-secondary",
                selected &&
                  "border-primary bg-primary text-primary-foreground shadow-soft hover:bg-primary",
                status === "taken" &&
                  "cursor-not-allowed bg-muted text-muted-foreground line-through decoration-1",
                status === "past" &&
                  "cursor-not-allowed border-dashed bg-transparent text-muted-foreground/50",
                status === "mine" && "cursor-default border-primary/40 bg-secondary text-primary",
              )}
            >
              {time}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        {freeCount > 0 ? t("booking.freeSlots", { count: freeCount }) : t("booking.noFreeSlots")}
      </p>
    </div>
  );
}
