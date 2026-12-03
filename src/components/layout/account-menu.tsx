import { useLocalizedNavigate } from "@/hooks/use-locale-path";
import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { CalendarCheck, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/auth-context";
import { displayIdentifier } from "@/features/auth/identifier";
import { displayName } from "@/features/auth/roles";
import { adminLinks } from "@/lib/site-config";

// fixed width so the header does not shift while the session is checked
export function AccountMenu() {
  return (
    <div className="flex w-10 shrink-0 xl:w-[6.75rem]">
      <AccountMenuContent />
    </div>
  );
}

function AccountMenuContent() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const { t } = useTranslation();
  const navigate = useLocalizedNavigate();

  if (loading) {
    return (
      <div role="status" className="flex h-10 w-full items-center gap-2 rounded-full p-1">
        <span className="size-8 shrink-0 rounded-full bg-secondary" />
        <span className="hidden h-3 flex-1 rounded-full bg-secondary xl:block" />
        <span className="sr-only">{t("common.loading")}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <Button asChild variant="ghost" className="h-10 w-full px-0 xl:px-3">
        <Link to="/login" aria-label={t("nav.signIn")}>
          <UserRound />
          <span className="hidden xl:inline">{t("nav.signIn")}</span>
        </Link>
      </Button>
    );
  }

  const name = displayName(user);
  const hasName = Boolean(name && name !== user.email);
  const initials = hasName
    ? name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label={t("nav.account")}
          className="h-10 min-w-0 w-full justify-center rounded-full border border-border/60 bg-secondary/50 p-0 xl:justify-start xl:gap-2 xl:py-1 xl:pl-1 xl:pr-3"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {initials || <UserRound className="size-4" />}
          </span>
          <span className="hidden min-w-0 truncate text-sm font-medium xl:inline">
            {hasName ? name.split(/\s+/)[0] : t("nav.account")}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-semibold">{hasName ? name : t("nav.account")}</p>
          <p className="truncate text-xs text-muted-foreground">{displayIdentifier(user.email)}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/booking">
            <CalendarCheck className="size-4" /> {t("nav.myBookings")}
          </Link>
        </DropdownMenuItem>
        {isAdmin ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs uppercase tracking-wider text-muted-foreground">
              {t("admin.title")}
            </DropdownMenuLabel>
            {adminLinks.map((l) => (
              <DropdownMenuItem key={l.to} asChild>
                <Link to={l.to}>
                  <LayoutDashboard className="size-4" /> {t(l.labelKey)}
                </Link>
              </DropdownMenuItem>
            ))}
          </>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={async () => {
            await signOut();
            toast.success(t("auth.signedOut"));
            navigate("/");
          }}
        >
          <LogOut className="size-4" /> {t("nav.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
