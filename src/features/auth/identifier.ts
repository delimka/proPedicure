export const PHONE_LOGIN_DOMAIN = "phone.invalid";

const PHONE_PATTERN = /^\+?[0-9 ()-]{6,20}$/;
const ESTONIA_CODE = "372";

export function isPhoneIdentifier(value: string): boolean {
  const v = value.trim();
  return !v.includes("@") && PHONE_PATTERN.test(v);
}

export function phoneDigits(value: string): string {
  const trimmed = value.trim();
  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (!trimmed.startsWith("+") && digits.length <= 8) digits = ESTONIA_CODE + digits;
  return digits;
}

export function toLoginEmail(identifier: string): string | null {
  const v = identifier.trim();
  if (isPhoneIdentifier(v)) return `${phoneDigits(v)}@${PHONE_LOGIN_DOMAIN}`;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v.toLowerCase() : null;
}
