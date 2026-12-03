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
import { displayName } from "@/features/auth/roles";
import { adminLinks } from "@/lib/site-config";

// fixed width so the header does not shift while the session is checked
export function AccountMenu() {
  return (
    <div className="flex w-10 justify-end xl:w-[6.75rem]">
      <AccountMenuContent />
    </div>
  );
}

function AccountMenuContent() {
  const { user, isAdmin, signOut } = useAuth();
  const { t } = useTranslation();
  const navigate = useLocalizedNavigate();

  if (!user) {
    return (
      <Button asChild variant="ghost" size="sm" className="h-10 px-3">
        <Link to="/login">
          <UserRound />
          <span className="hidden xl:inline">{t("nav.signIn")}</span>
        </Link>
      </Button>
    );
  }

  const name = displayName(user);
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("nav.account")}>
          <span className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
            {initials || <UserRound className="size-4" />}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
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
