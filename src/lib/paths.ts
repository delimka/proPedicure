import { defaultLanguage, languages, type LanguageCode } from "../i18n/languages";

const codes = languages.map((l) => l.code) as readonly string[];

export function isLanguage(value: string | null | undefined): value is LanguageCode {
  return !!value && codes.includes(value);
}

export function splitLanguage(pathname: string): {
  lang: LanguageCode;
  path: string;
  prefixed: boolean;
} {
  const match = /^\/([a-z]{2})(?=\/|$)(.*)$/.exec(pathname);
  if (match && isLanguage(match[1]) && match[1] !== defaultLanguage) {
    return { lang: match[1], path: match[2] || "/", prefixed: true };
  }
  return { lang: defaultLanguage, path: pathname || "/", prefixed: false };
}

export function localizePath(to: string, lang: LanguageCode): string {
  if (!to.startsWith("/")) return to;
  if (splitLanguage(to).prefixed) return to;
  if (lang === defaultLanguage) return to;
  if (to === "/") return `/${lang}`;
  if (/^\/[?#]/.test(to)) return `/${lang}${to.slice(1)}`;
  return `/${lang}${to}`;
}

export function switchLanguage(pathname: string, lang: LanguageCode): string {
  return localizePath(splitLanguage(pathname).path, lang);
}
