import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { languages } from "@/i18n/languages";
import { rememberLanguage } from "@/i18n/preference";
import { useLocale } from "@/hooks/use-locale-path";
import { switchLanguage } from "@/lib/paths";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const active = useLocale();
  const location = useLocation();
  const navigate = useNavigate();

  const select = (code: (typeof languages)[number]["code"]) => {
    rememberLanguage(code);
    void i18n.changeLanguage(code);
    navigate(`${switchLanguage(location.pathname, code)}${location.search}${location.hash}`, {
      preventScrollReset: true,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-11 gap-1.5 px-3 [&_svg]:size-6"
          aria-label={t("nav.language")}
        >
          <Globe aria-hidden="true" />
          <span className="text-xs font-bold tracking-wider">{active.toUpperCase()}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onSelect={() => select(lang.code)}
            className="justify-between"
          >
            <span>{lang.label}</span>
            {lang.code === active ? <Check className="size-4 text-primary" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
