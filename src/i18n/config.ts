import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import en from "@/messages/en.json";
import et from "@/messages/et.json";
import ru from "@/messages/ru.json";
import { defaultLanguage, languages } from "./languages";

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, et: { translation: et }, ru: { translation: ru } },
    supportedLngs: languages.map((l) => l.code),
    nonExplicitSupportedLngs: true,
    fallbackLng: defaultLanguage,
    interpolation: { escapeValue: false },
    detection: {
      order: ["querystring", "localStorage"],
      lookupQuerystring: "lng",
      lookupLocalStorage: "i18nextLng",
      caches: ["localStorage"],
    },
  });

const syncHtmlLang = (lng: string) =>
  document.documentElement.setAttribute("lang", lng.slice(0, 2));
syncHtmlLang(i18n.resolvedLanguage ?? defaultLanguage);
i18n.on("languageChanged", (lng) => {
  syncHtmlLang(lng);
  const url = new URL(window.location.href);
  if (url.searchParams.has("lng") && url.searchParams.get("lng") !== lng.slice(0, 2)) {
    url.searchParams.delete("lng");
    window.history.replaceState(window.history.state, "", url);
  }
});

export default i18n;
