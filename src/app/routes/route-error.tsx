import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";

export function RouteError() {
  const error = useRouteError();
  const { t } = useTranslation();
  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "";

  return (
    <div className="grid min-h-svh place-items-center bg-background p-6 text-center">
      <div className="max-w-md space-y-5">
        <BrandMark weight="bold" className="mx-auto size-16 text-primary" />
        <h1 className="text-4xl font-semibold">{t("errors.title")}</h1>
        <p className="text-muted-foreground">{t("errors.text")}</p>
        {detail ? <p className="font-mono text-xs text-muted-foreground">{detail}</p> : null}
        <div className="flex justify-center gap-3">
          <Button onClick={() => window.location.reload()}>{t("common.retry")}</Button>
          <Button asChild variant="outline">
            <Link to="/">{t("errors.home")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
