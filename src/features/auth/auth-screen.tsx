import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useLocalePath, useLocalizedNavigate } from "@/hooks/use-locale-path";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { BrandEmblem } from "@/components/brand/brand-emblem";
import { BackendNotice } from "@/components/feedback/backend-notice";
import { PageLoader } from "@/components/feedback/page-loader";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";
import { useAuth } from "./auth-context";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";
import { UpdatePasswordForm } from "./update-password-form";

type Tab = "login" | "register";

export function AuthScreen() {
  const { t } = useTranslation();
  const navigate = useLocalizedNavigate();
  const localize = useLocalePath();
  const [params] = useSearchParams();
  const { user, loading, isPasswordRecovery, clearPasswordRecovery } = useAuth();
  const [tab, setTab] = useState<Tab>(params.get("tab") === "register" ? "register" : "login");
  const next = safeNext(params.get("next"));

  useEffect(() => {
    if (params.get("tab") === "register") setTab("register");
  }, [params]);

  if (loading) return <PageLoader />;
  if (user && !isPasswordRecovery) return <Navigate to={localize(next)} replace />;

  const title = isPasswordRecovery
    ? t("auth.resetTitle")
    : tab === "login"
      ? t("auth.welcomeBack")
      : t("auth.createAccount");
  const subtitle = isPasswordRecovery
    ? t("auth.resetSubtitle")
    : tab === "login"
      ? t("auth.loginSubtitle")
      : t("auth.registerSubtitle");

  return (
    <div className="container grid gap-10 py-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:py-20">
      <aside className="surface-wash relative hidden overflow-hidden rounded-[2rem] border bg-card p-12 lg:block">
        <BrandEmblem className="mx-auto w-full max-w-sm opacity-95 dark:hidden" />
        <BrandEmblem
          tone="light"
          className="mx-auto hidden w-full max-w-sm opacity-90 dark:block"
        />
        <p className="mt-10 text-center font-serif text-2xl italic text-muted-foreground">
          {t("auth.asideQuote")}
        </p>
      </aside>

      <div className="mx-auto w-full max-w-lg">
        <div className="mb-8 space-y-2 text-center lg:text-left">
          <p className="eyebrow">{t("auth.eyebrow")}</p>
          <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        {!env.isBackendConfigured ? <BackendNotice className="mb-6" /> : null}

        <div className="rounded-[1.75rem] border bg-card p-6 shadow-soft sm:p-8">
          {isPasswordRecovery ? (
            <UpdatePasswordForm
              onSuccess={() => {
                clearPasswordRecovery();
                navigate("/booking", { replace: true });
              }}
            />
          ) : (
            <>
              <div
                role="tablist"
                aria-label={t("auth.eyebrow")}
                className="mb-6 grid grid-cols-2 rounded-full bg-muted p-1"
              >
                {(["login", "register"] as const).map((value) => (
                  <button
                    key={value}
                    role="tab"
                    type="button"
                    aria-selected={tab === value}
                    onClick={() => setTab(value)}
                    className={cn(
                      "relative rounded-full py-2 text-sm font-semibold transition-colors",
                      tab === value
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tab === value ? (
                      <motion.span
                        layoutId="auth-tab"
                        className="absolute inset-0 rounded-full bg-primary shadow-soft"
                      />
                    ) : null}
                    <span className="relative">
                      {value === "login" ? t("auth.signIn") : t("auth.register")}
                    </span>
                  </button>
                ))}
              </div>
              {tab === "login" ? (
                <LoginForm onSuccess={() => navigate(next, { replace: true })} />
              ) : (
                <RegisterForm onSuccess={() => navigate(next, { replace: true })} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/booking";
}
