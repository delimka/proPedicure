import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { localeTag } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  addDays,
  BOOKING_WINDOW_DAYS,
  calendarDays,
  fromDateKey,
  isSelectableDay,
  toDateKey,
} from "./schedule";

interface DatePickerProps {
  value: string;
  onChange: (dateKey: string) => void;
  closed?: ReadonlySet<string>;
}

export function DatePicker({ value, onChange, closed }: DatePickerProps) {
  const { t, i18n } = useTranslation();
  const locale = localeTag(i18n.language);
  const selected = fromDateKey(value);
  const [view, setView] = useState({ year: selected.getFullYear(), month: selected.getMonth() });
  const now = new Date();
  const todayKey = toDateKey(now);
  const lastDay = addDays(fromDateKey(todayKey), BOOKING_WINDOW_DAYS);

  const days = useMemo(() => calendarDays(view.year, view.month), [view]);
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

  return (
    <div className="select-none">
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

      <div className="grid grid-cols-7 gap-1 text-center text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">
        {weekdays.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>
      <div role="grid" className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const key = toDateKey(day);
          const inMonth = day.getMonth() === view.month;
          const selectable = isSelectableDay(day, now, closed);
          const isClosed = closed?.has(key) ?? false;
          const isSelected = key === value;
          const isToday = key === todayKey;
          return (
            <button
              key={key}
              type="button"
              role="gridcell"
              aria-selected={isSelected}
              aria-label={new Intl.DateTimeFormat(locale, { dateStyle: "full" }).format(day)}
              disabled={!selectable}
              onClick={() => onChange(key)}
              className={cn(
                "relative grid aspect-square place-items-center rounded-full text-sm font-medium transition-colors",
                !inMonth && "opacity-40",
                selectable ? "hover:bg-secondary" : "cursor-not-allowed text-muted-foreground/50",
                isClosed && inMonth && "line-through decoration-muted-foreground/50",
                isSelected && "bg-primary text-primary-foreground shadow-soft hover:bg-primary",
              )}
            >
              {day.getDate()}
              {isToday && !isSelected ? (
                <span className="absolute bottom-1.5 size-1 rounded-full bg-primary" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
