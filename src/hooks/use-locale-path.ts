import { useCallback } from "react";
import { useLocation, useNavigate, type NavigateOptions } from "react-router-dom";
import { localizePath, splitLanguage } from "@/lib/paths";

export function useLocale() {
  return splitLanguage(useLocation().pathname).lang;
}

export function useLocalePath() {
  const lang = useLocale();
  return useCallback((to: string) => localizePath(to, lang), [lang]);
}

export function useLocalizedNavigate() {
  const navigate = useNavigate();
  const localize = useLocalePath();
  return useCallback(
    (to: string, options?: NavigateOptions) => navigate(localize(to), options),
    [navigate, localize],
  );
}
