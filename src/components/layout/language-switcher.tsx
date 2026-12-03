import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { currentLanguage, languages } from "@/i18n/languages";
import { LanguageFlag } from "./language-flag";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const active = currentLanguage(i18n.resolvedLanguage);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-10 gap-1.5 px-3"
          aria-label={t("nav.language")}
        >
          <LanguageFlag code={active} />
          <span className="text-xs font-bold tracking-wider">{active.toUpperCase()}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onSelect={() => void i18n.changeLanguage(lang.code)}
            className="justify-between"
          >
            <span className="flex items-center gap-2.5">
              <LanguageFlag code={lang.code} />
              {lang.label}
            </span>
            {lang.code === active ? <Check className="size-4 text-primary" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
