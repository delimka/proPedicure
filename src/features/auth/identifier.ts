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

export function isPhoneLoginEmail(email: string | null | undefined): boolean {
  return email?.toLowerCase().endsWith(`@${PHONE_LOGIN_DOMAIN}`) ?? false;
}

export function displayIdentifier(email: string | null | undefined): string {
  if (!email) return "";
  if (!isPhoneLoginEmail(email)) return email;
  const digits = email.slice(0, -`@${PHONE_LOGIN_DOMAIN}`.length);
  if (!/^\d+$/.test(digits)) return "";
  if (!digits.startsWith(ESTONIA_CODE)) return `+${digits}`;
  const local = digits.slice(ESTONIA_CODE.length);
  if (local.length !== 7 && local.length !== 8) return `+${digits}`;
  const split = local.length === 8 ? 4 : 3;
  return `+${ESTONIA_CODE} ${local.slice(0, split)} ${local.slice(split)}`;
}
