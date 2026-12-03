import { Link } from "@/components/navigation/localized-link";
import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { useSeo } from "@/hooks/use-seo";

export default function NotFoundPage() {
  const { t } = useTranslation();
  useSeo({ title: "404", noindex: true });
  return (
    <div className="container grid min-h-[60vh] place-items-center py-20 text-center">
      <div className="space-y-5">
        <BrandMark className="mx-auto size-20 text-primary/80" />
        <p className="eyebrow">404</p>
        <h1 className="text-5xl font-semibold">{t("errors.notFound")}</h1>
        <Button asChild>
          <Link to="/">{t("errors.home")}</Link>
        </Button>
      </div>
    </div>
  );
}
