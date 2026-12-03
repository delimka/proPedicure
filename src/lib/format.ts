const localeTags: Record<string, string> = { et: "et-EE", en: "en-GB", ru: "ru-RU" };

export function localeTag(language: string): string {
  return localeTags[language.slice(0, 2)] ?? "et-EE";
}

export function formatPrice(value: number, language: string): string {
  return new Intl.NumberFormat(localeTag(language), {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

/** `dateKey` is a local calendar date in `YYYY-MM-DD` form. */
export function formatDateKey(
  dateKey: string,
  language: string,
  options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "long" },
): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat(localeTag(language), options).format(new Date(y, m - 1, d));
}

export function formatDateTime(iso: string, language: string): string {
  return new Intl.DateTimeFormat(localeTag(language), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function formatDuration(minutes: number, unit: string): string {
  return `${minutes} ${unit}`;
}
