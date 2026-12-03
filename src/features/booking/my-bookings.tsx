import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CalendarX2, Clock, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateKey } from "@/lib/format";
import { localizedServiceName, type Service } from "@/features/services/catalog";
import { useCancelBooking, useCancelGuestBooking, type BookingSummary } from "./api";
import { isUpcoming, MAX_UPCOMING_BOOKINGS, normalizeTime } from "./schedule";

interface MyBookingsProps {
  bookings: BookingSummary[] | undefined;
  loading: boolean;
  services: Service[];
}

export function MyBookings({ bookings, loading, services }: MyBookingsProps) {
  const { t, i18n } = useTranslation();
  const cancelOwn = useCancelBooking();
  const cancelGuest = useCancelGuestBooking();
  const [toCancel, setToCancel] = useState<BookingSummary | null>(null);
  const upcoming = (bookings ?? []).filter((b) => isUpcoming(b));
  const nameOf = (id: number) => {
    const s = services.find((x) => x.id === id);
    return s ? localizedServiceName(s, i18n.language) : `#${id}`;
  };

  return (
    <section
      aria-labelledby="my-bookings"
      className="rounded-[1.75rem] border bg-card p-6 shadow-soft"
    >
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 id="my-bookings" className="text-2xl font-semibold">
          {t("booking.mine.title")}
        </h2>
        <span className="text-xs text-muted-foreground">
          {upcoming.length}/{MAX_UPCOMING_BOOKINGS}
        </span>
      </div>

      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-16 rounded-2xl" />
        </div>
      ) : upcoming.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarX2 className="size-4" /> {t("booking.mine.empty")}
        </p>
      ) : (
        <ul className="space-y-2">
          {upcoming.map((b) => (
            <li key={b.id} className="flex items-start gap-3 rounded-2xl bg-muted/60 p-3.5">
              <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-center leading-none text-primary-foreground">
                <span className="font-serif text-xl font-semibold">{b.date.slice(8, 10)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold first-letter:uppercase">
                  {formatDateKey(b.date, i18n.language)}
                </p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" /> {normalizeTime(b.time)}
                </p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {b.service_ids.map(nameOf).join(" · ")}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-destructive"
                onClick={() => setToCancel(b)}
                aria-label={t("booking.mine.cancel")}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toCancel !== null}
        onOpenChange={(o) => !o && setToCancel(null)}
        title={t("booking.mine.cancelTitle")}
        description={
          toCancel
            ? `${formatDateKey(toCancel.date, i18n.language)}, ${normalizeTime(toCancel.time)}`
            : undefined
        }
        confirmLabel={t("booking.mine.cancel")}
        pending={cancelOwn.isPending || cancelGuest.isPending}
        onConfirm={() => {
          if (!toCancel) return;
          const callbacks = {
            onSuccess: () => {
              toast.success(t("booking.mine.cancelled"));
              setToCancel(null);
            },
            onError: () => toast.error(t("booking.errors.generic")),
          };
          if (toCancel.guest_token) cancelGuest.mutate(toCancel.guest_token, callbacks);
          else cancelOwn.mutate(toCancel.id, callbacks);
        }}
      />
    </section>
  );
}
