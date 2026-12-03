import { isLanguage, localizePath, splitLanguage } from "@/lib/paths";
import type { LanguageCode } from "./languages";

const STORAGE_KEY = "i18nextLng";

export function rememberLanguage(lang: LanguageCode) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // storage can be blocked
  }
}

function storedLanguage() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)?.slice(0, 2);
    return isLanguage(value) ? value : null;
  } catch {
    return null;
  }
}

// old links used ?lng=ru, and a visitor who picked a language should land on it again
export function applyLanguagePreference() {
  const url = new URL(window.location.href);
  const fromQuery = url.searchParams.get("lng");
  const { lang, path, prefixed } = splitLanguage(url.pathname);

  let target: LanguageCode | null = null;
  if (isLanguage(fromQuery)) {
    target = fromQuery;
    url.searchParams.delete("lng");
  } else if (!prefixed) {
    const stored = storedLanguage();
    if (stored && stored !== lang) target = stored;
  }

  if (target) {
    rememberLanguage(target);
    const next = `${localizePath(path, target)}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, "", next);
  } else if (prefixed) {
    rememberLanguage(lang);
  }
}
