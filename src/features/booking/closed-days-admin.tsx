import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CalendarOff, ChevronLeft, ChevronRight } from "lucide-react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { formatDateKey, localeTag } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useBookingCountsByDay, useClosedDays, useSetClosedDay } from "./api";
import { addDays, BOOKING_WINDOW_DAYS, calendarDays, fromDateKey, toDateKey } from "./schedule";

export function ClosedDaysAdmin() {
  const { t, i18n } = useTranslation();
  const locale = localeTag(i18n.language);
  const today = new Date();
  const todayKey = toDateKey(today);
  const lastDay = addDays(fromDateKey(todayKey), BOOKING_WINDOW_DAYS);
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [confirm, setConfirm] = useState<string | null>(null);

  const days = useMemo(() => calendarDays(view.year, view.month), [view]);
  const closed = useClosedDays().data ?? new Set<string>();
  const counts = useBookingCountsByDay(toDateKey(days[0]), toDateKey(days[days.length - 1])).data;
  const setClosed = useSetClosedDay();

  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) =>
        new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2024, 0, 1 + i)),
      ),
    [locale],
  );
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
    new Date(view.year, view.month, 1),
  );
  const canPrev = new Date(view.year, view.month, 1) > fromDateKey(todayKey);
  const canNext = new Date(view.year, view.month + 1, 1) <= lastDay;
  const shift = (delta: number) =>
    setView(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const save = (date: string, value: boolean) =>
    setClosed.mutate(
      { date, closed: value },
      {
        onSuccess: () =>
          toast.success(t(value ? "admin.daysOff.closedSaved" : "admin.daysOff.openedSaved")),
        onError: (error) =>
          toast.error(
            String((error as { message?: string }).message).includes("closed_days")
              ? t("admin.daysOff.missingTable")
              : t("admin.loadError"),
          ),
      },
    );

  const toggle = (date: string) => {
    if (closed.has(date)) return save(date, false);
    if ((counts?.get(date) ?? 0) > 0) return setConfirm(date);
    save(date, true);
  };

  const upcoming = [...closed].sort();

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <section className="rounded-[1.75rem] border bg-card p-5 shadow-soft sm:p-7">
        <p className="mb-6 text-sm text-muted-foreground">{t("admin.daysOff.hint")}</p>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-serif text-2xl font-semibold first-letter:uppercase">{monthLabel}</p>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => shift(-1)}
              disabled={!canPrev}
              aria-label={t("booking.prevMonth")}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => shift(1)}
              disabled={!canNext}
              aria-label={t("booking.nextMonth")}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {weekdays.map((w) => (
            <span key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {days.map((day) => {
            const key = toDateKey(day);
            const inMonth = day.getMonth() === view.month;
            const editable = key >= todayKey && day <= lastDay;
            const isClosed = closed.has(key);
            const count = counts?.get(key) ?? 0;
            return (
              <button
                key={key}
                type="button"
                disabled={!editable}
                onClick={() => toggle(key)}
                aria-pressed={isClosed}
                aria-label={`${formatDateKey(key, i18n.language, { dateStyle: "full" })}: ${t(
                  isClosed ? "admin.daysOff.closed" : "admin.daysOff.open",
                )}`}
                className={cn(
                  "flex min-h-16 flex-col items-start justify-between rounded-xl border p-2 text-left text-sm transition-colors sm:min-h-20",
                  !inMonth && "opacity-40",
                  !editable &&
                    "cursor-not-allowed border-transparent bg-muted/40 text-muted-foreground/60",
                  editable && !isClosed && "hover:border-primary/50 hover:bg-secondary",
                  isClosed && "border-destructive/40 bg-destructive/10 text-destructive",
                  key === todayKey && "ring-2 ring-primary/40",
                )}
              >
                <span className="font-semibold">{day.getDate()}</span>
                {isClosed ? (
                  <CalendarOff className="size-4" />
                ) : count > 0 && editable ? (
                  <span className="rounded-full bg-primary/10 px-1.5 text-[0.65rem] font-semibold text-primary">
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-[1.75rem] border bg-card p-5 shadow-soft sm:p-7">
        <h2 className="text-2xl font-semibold">{t("admin.daysOff.upcoming")}</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">{t("admin.daysOff.none")}</p>
        ) : (
          <ul className="mt-4 divide-y">
            {upcoming.map((key) => (
              <li key={key} className="flex items-center justify-between gap-3 py-3">
                <span className="text-sm font-medium first-letter:uppercase">
                  {formatDateKey(key, i18n.language, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </span>
                <Button variant="outline" size="sm" onClick={() => save(key, false)}>
                  {t("admin.daysOff.reopen")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={t("admin.daysOff.bookings", { count: confirm ? (counts?.get(confirm) ?? 0) : 0 })}
        description={t("admin.daysOff.hasBookings")}
        confirmLabel={t("admin.daysOff.closed")}
        onConfirm={() => {
          if (confirm) save(confirm, true);
          setConfirm(null);
        }}
      />
    </div>
  );
}
