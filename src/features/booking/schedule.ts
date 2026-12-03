/**
 * Pure scheduling rules. Opening hours must match the
 * `bookings_time_in_opening_hours` constraint in supabase/migrations.
 */
export const SLOT_TIMES = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"] as const;
export const MAX_UPCOMING_BOOKINGS = 2;
export const BOOKING_WINDOW_DAYS = 60;

export type SlotStatus = "free" | "taken" | "mine" | "past";

/** Local calendar date as `YYYY-MM-DD` (not UTC — avoids off-by-one near midnight). */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** "08:00:00" (Postgres `time`) → "08:00". */
export function normalizeTime(time: string): string {
  return time.slice(0, 5);
}

export function slotDateTime(dateKey: string, time: string): Date {
  const [h, min] = normalizeTime(time).split(":").map(Number);
  const date = fromDateKey(dateKey);
  date.setHours(h, min, 0, 0);
  return date;
}

export function isUpcoming(booking: { date: string; time: string }, now = new Date()): boolean {
  return slotDateTime(booking.date, booking.time) > now;
}

export function countUpcoming(bookings: { date: string; time: string }[], now = new Date()): number {
  return bookings.filter((b) => isUpcoming(b, now)).length;
}

/** Days a client may pick: today … today + window, skipping days with no future slot left. */
export function isSelectableDay(day: Date, now = new Date()): boolean {
  const today = fromDateKey(toDateKey(now));
  const last = addDays(today, BOOKING_WINDOW_DAYS);
  if (day < today || day > last) return false;
  const key = toDateKey(day);
  return SLOT_TIMES.some((t) => slotDateTime(key, t) > now);
}

export function firstSelectableDay(now = new Date()): string {
  for (let i = 0; i <= BOOKING_WINDOW_DAYS; i++) {
    const day = addDays(fromDateKey(toDateKey(now)), i);
    if (isSelectableDay(day, now)) return toDateKey(day);
  }
  return toDateKey(now);
}

export function slotStatuses(
  dateKey: string,
  taken: ReadonlySet<string>,
  mine: ReadonlySet<string>,
  now = new Date(),
): { time: string; status: SlotStatus }[] {
  return SLOT_TIMES.map((time) => {
    let status: SlotStatus = "free";
    if (mine.has(time)) status = "mine";
    else if (slotDateTime(dateKey, time) <= now) status = "past";
    else if (taken.has(time)) status = "taken";
    return { time, status };
  });
}

/** 6×7 grid for a month view starting on Monday. */
export function calendarDays(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Monday = 0
  const start = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
