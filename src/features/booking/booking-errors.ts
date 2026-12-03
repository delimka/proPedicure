/** Maps database errors (see validate_booking() in the migration) to translation keys. */
export function bookingErrorKey(error: unknown): string {
  const e = error as { code?: string; message?: string } | null;
  const message = e?.message ?? "";
  if (e?.code === "23505" || message.includes("bookings_slot_unique")) return "booking.errors.slotTaken";
  if (message.includes("booking_limit_reached")) return "booking.errors.limit";
  if (message.includes("booking_in_past")) return "booking.errors.past";
  if (message.includes("booking_too_far")) return "booking.errors.tooFar";
  if (message.includes("invalid_services")) return "booking.errors.services";
  if (message.includes("bookings_time_in_opening_hours")) return "booking.errors.hours";
  return "booking.errors.generic";
}
