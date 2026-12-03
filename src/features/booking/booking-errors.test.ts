import { describe, expect, it } from "vitest";
import { bookingErrorKey } from "./booking-errors";

describe("bookingErrorKey", () => {
  it("maps unique violations to slot taken", () => {
    expect(bookingErrorKey({ code: "23505", message: "duplicate key" })).toBe(
      "booking.errors.slotTaken",
    );
  });
  it("maps trigger codes", () => {
    expect(bookingErrorKey({ code: "P0001", message: "booking_limit_reached" })).toBe(
      "booking.errors.limit",
    );
    expect(bookingErrorKey({ message: "booking_in_past" })).toBe("booking.errors.past");
  });
  it("falls back to a generic message", () => {
    expect(bookingErrorKey(new Error("network"))).toBe("booking.errors.generic");
    expect(bookingErrorKey(null)).toBe("booking.errors.generic");
  });
});
