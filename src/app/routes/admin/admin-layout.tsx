import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { NavLink } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { PageLoader } from "@/components/feedback/page-loader";
import { useSeo } from "@/hooks/use-seo";
import { RequireAdmin } from "@/features/auth/require-admin";
import { adminLinks } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export default function AdminLayout() {
  const { t } = useTranslation();
  useSeo({ title: t("admin.title"), noindex: true });
  return (
    <RequireAdmin>
      <div className="border-b bg-card">
        <div className="container flex flex-col gap-4 py-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">{t("admin.eyebrow")}</p>
            <h1 className="mt-2 text-4xl font-semibold">{t("admin.title")}</h1>
          </div>
          <nav
            aria-label={t("admin.title")}
            className="-mx-1 flex gap-1 overflow-x-auto rounded-full bg-muted p-1"
          >
            {adminLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cn(
                    "whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "text-muted-foreground hover:text-foreground",
                  )
                }
              >
                {t(l.labelKey)}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
      <div className="container py-10">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </div>
    </RequireAdmin>
  );
}
