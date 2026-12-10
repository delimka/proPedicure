import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Link, NavLink } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { Menu, Phone } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/features/auth/auth-context";
import { SERVICES_HUB_PATH } from "@/features/services/service-pages";
import { useLocalePath } from "@/hooks/use-locale-path";
import { adminLinks, homeSections, siteConfig } from "@/lib/site-config";
import { splitLanguage } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account-menu";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const { t } = useTranslation();
  const { user, isAdmin, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const localize = useLocalePath();
  const home = localize("/");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuNavigation = useRef(false);

  const closeMenuForNavigation = () => {
    menuNavigation.current = true;
    setOpen(false);
  };

  // switching language only swaps the prefix; keep the menu open for that
  const pagePath = splitLanguage(location.pathname).path;
  useEffect(() => setOpen(false), [pagePath, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    ...homeSections.map((s) => ({
      to: s.id === "services" ? SERVICES_HUB_PATH : `/#${s.id}`,
      label: t(s.labelKey),
    })),
    { to: "/gallery", label: t("nav.gallery") },
  ];

  const linkClass =
    "rounded-full px-3.5 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-secondary hover:text-foreground";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-transparent transition-[background-color,border-color,box-shadow]",
        scrolled
          ? "border-border/70 bg-background/85 shadow-[0_1px_0_hsl(var(--border)/0.4)] backdrop-blur-md"
          : "bg-background/0",
      )}
    >
      <div className="container flex h-[4.75rem] items-center justify-between gap-4">
        <a
          href={home}
          aria-label={siteConfig.name}
          className="rounded-full"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "instant" });
            if (location.pathname !== home || location.hash || location.search) navigate(home);
          }}
        >
          <BrandLogo className="hidden sm:inline-flex" />
          <BrandLogo compact className="sm:hidden" />
        </a>

        <nav aria-label={t("nav.main")} className="hidden items-center gap-1 lg:flex">
          {links.map((l) =>
            l.to.startsWith("/#") ? (
              <Link key={l.to} to={l.to} className={linkClass}>
                {l.label}
              </Link>
            ) : (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cn(linkClass, isActive && "bg-secondary text-foreground")
                }
              >
                {l.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1">
          <div className="hidden items-center gap-1 md:flex">
            <LanguageSwitcher />
            <ThemeToggle />
            <AccountMenu />
          </div>
          <Button asChild size="sm" className="ml-1 hidden h-10 px-5 sm:inline-flex">
            <Link to="/booking">{t("nav.book")}</Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-16 w-16 shrink-0 flex-col gap-1 rounded-2xl text-primary hover:bg-transparent lg:hidden [&_svg]:size-7"
                aria-label={t("nav.openMenu")}
              >
                <Menu aria-hidden="true" />
                <span className="text-sm font-medium leading-none">{t("nav.menu")}</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[88vw] max-w-sm flex-col gap-0 overflow-y-auto bg-background p-0"
              onCloseAutoFocus={(event) => {
                if (!menuNavigation.current) return;
                event.preventDefault();
                menuNavigation.current = false;
              }}
            >
              <SheetHeader className="p-5 pb-3 text-left">
                <SheetTitle asChild>
                  <span>
                    <BrandLogo compact />
                  </span>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 border-b px-5 pb-4">
                <a
                  href={siteConfig.phone.href}
                  className="inline-flex items-center gap-2 text-sm font-medium"
                >
                  <Phone className="size-4 text-primary" /> {siteConfig.phone.display}
                </a>
                <div className="ml-auto flex items-center">
                  <LanguageSwitcher />
                  <ThemeToggle />
                </div>
              </div>
              <nav aria-label={t("nav.main")} className="flex flex-col p-3">
                {links.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={closeMenuForNavigation}
                    className="rounded-xl px-4 py-3 font-serif text-2xl font-medium hover:bg-secondary"
                  >
                    {l.label}
                  </Link>
                ))}
                {user ? (
                  <Link
                    to="/booking"
                    onClick={closeMenuForNavigation}
                    className="rounded-xl px-4 py-3 font-serif text-2xl font-medium hover:bg-secondary"
                  >
                    {t("nav.myBookings")}
                  </Link>
                ) : null}
                {isAdmin ? (
                  <div className="mt-3 border-t px-4 pt-4">
                    <p className="eyebrow mb-2">{t("admin.title")}</p>
                    <div className="grid grid-cols-2 gap-1">
                      {adminLinks.map((l) => (
                        <Link
                          key={l.to}
                          to={l.to}
                          onClick={closeMenuForNavigation}
                          className="rounded-lg px-2 py-2 text-sm hover:bg-secondary"
                        >
                          {t(l.labelKey)}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </nav>
              <div className="mt-auto space-y-3 border-t p-5">
                <Button asChild size="lg" className="w-full">
                  <Link to="/booking" onClick={closeMenuForNavigation}>
                    {t("nav.book")}
                  </Link>
                </Button>
                {user ? (
                  <Button variant="outline" className="w-full" onClick={() => void signOut()}>
                    {t("nav.signOut")}
                  </Button>
                ) : (
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/login" onClick={closeMenuForNavigation}>
                      {t("nav.signIn")}
                    </Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
