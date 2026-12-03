import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "@/messages/en.json";
import et from "@/messages/et.json";
import ru from "@/messages/ru.json";
import { splitLanguage } from "@/lib/paths";
import { defaultLanguage, languages } from "./languages";

const isBrowser = typeof window !== "undefined";

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, et: { translation: et }, ru: { translation: ru } },
  lng: isBrowser ? splitLanguage(window.location.pathname).lang : defaultLanguage,
  supportedLngs: languages.map((l) => l.code),
  fallbackLng: defaultLanguage,
  interpolation: { escapeValue: false },
  initAsync: false,
});

if (isBrowser) {
  const syncHtmlLang = (lng: string) =>
    document.documentElement.setAttribute("lang", lng.slice(0, 2));
  syncHtmlLang(i18n.language);
  i18n.on("languageChanged", syncHtmlLang);
}

export default i18n;
