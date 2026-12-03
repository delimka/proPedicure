import { describe, expect, it } from "vitest";
import {
  calendarDays,
  countUpcoming,
  firstSelectableDay,
  isSelectableDay,
  normalizeTime,
  slotStatuses,
  toDateKey,
  BOOKING_WINDOW_DAYS,
} from "./schedule";

const at = (iso: string) => new Date(iso); // local time (no Z)

describe("schedule", () => {
  it("builds local date keys without UTC shift", () => {
    expect(toDateKey(at("2026-03-01T00:30:00"))).toBe("2026-03-01");
    expect(toDateKey(at("2026-12-31T23:59:00"))).toBe("2026-12-31");
  });

  it("normalizes Postgres time values", () => {
    expect(normalizeTime("08:00:00")).toBe("08:00");
    expect(normalizeTime("16:00")).toBe("16:00");
  });

  it("marks past, taken and own slots", () => {
    const now = at("2026-05-04T10:30:00");
    const slots = slotStatuses("2026-05-04", new Set(["12:00"]), new Set(["14:00"]), now);
    const byTime = Object.fromEntries(slots.map((s) => [s.time, s.status]));
    expect(byTime["08:00"]).toBe("past");
    expect(byTime["10:00"]).toBe("past");
    expect(byTime["11:00"]).toBe("free");
    expect(byTime["12:00"]).toBe("taken");
    expect(byTime["14:00"]).toBe("mine");
  });

  it("only counts upcoming bookings toward the limit", () => {
    const now = at("2026-05-04T12:00:00");
    const bookings = [
      { date: "2026-05-01", time: "09:00:00" },
      { date: "2026-05-04", time: "11:00:00" },
      { date: "2026-05-04", time: "13:00:00" },
      { date: "2026-06-01", time: "08:00:00" },
    ];
    expect(countUpcoming(bookings, now)).toBe(2);
  });

  it("limits selectable days to the booking window", () => {
    const now = at("2026-05-04T09:00:00");
    expect(isSelectableDay(at("2026-05-03T00:00:00"), now)).toBe(false);
    expect(isSelectableDay(at("2026-05-04T00:00:00"), now)).toBe(true);
    const lastDay = new Date(2026, 4, 4 + BOOKING_WINDOW_DAYS);
    expect(isSelectableDay(lastDay, now)).toBe(true);
    expect(isSelectableDay(new Date(2026, 4, 5 + BOOKING_WINDOW_DAYS), now)).toBe(false);
  });

  it("skips today once the last slot has passed", () => {
    expect(firstSelectableDay(at("2026-05-04T16:30:00"))).toBe("2026-05-05");
    expect(firstSelectableDay(at("2026-05-04T15:10:00"))).toBe("2026-05-04");
  });

  it("skips days off", () => {
    const now = at("2026-05-04T09:30:00");
    const closed = new Set(["2026-05-04", "2026-05-05"]);
    expect(isSelectableDay(at("2026-05-05T00:00:00"), now, closed)).toBe(false);
    expect(firstSelectableDay(now, closed)).toBe("2026-05-06");
  });

  it("builds a Monday-first 6-week grid", () => {
    const days = calendarDays(2026, 1); // February 2026 starts on Sunday
    expect(days).toHaveLength(42);
    expect(toDateKey(days[0])).toBe("2026-01-26");
    expect(days[0].getDay()).toBe(1);
    expect(toDateKey(days[6])).toBe("2026-02-01");
  });
});
