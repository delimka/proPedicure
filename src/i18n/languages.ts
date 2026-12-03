export const languages = [
  { code: "et", label: "Eesti", short: "ET" },
  { code: "en", label: "English", short: "EN" },
  { code: "ru", label: "Русский", short: "RU" },
] as const;

export type LanguageCode = (typeof languages)[number]["code"];

export const defaultLanguage: LanguageCode = "et";

export function currentLanguage(raw: string | undefined): LanguageCode {
  const code = raw?.slice(0, 2);
  return languages.some((l) => l.code === code) ? (code as LanguageCode) : defaultLanguage;
}
