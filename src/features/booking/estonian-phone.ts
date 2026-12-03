const NATIONAL = /^(5\d{6,7}|8[12]\d{6}|[3467]\d{6})$/;

export function normalizeEstonianPhone(value: string): string | null {
  let digits = value.replace(/[\s()-]/g, "");
  if (!/^\+?\d+$/.test(digits)) return null;
  digits = digits.replace(/^\+/, "");
  if (digits.startsWith("00372")) digits = digits.slice(5);
  else if (digits.startsWith("372") && digits.length >= 10) digits = digits.slice(3);
  return NATIONAL.test(digits) ? `+372${digits}` : null;
}
