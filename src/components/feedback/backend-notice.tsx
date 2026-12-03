import { useTranslation } from "react-i18next";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shown when VITE_SUPABASE_* are missing, so the site still renders as a demo. */
export function BackendNotice({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div className={cn("flex gap-3 rounded-2xl border border-dashed bg-muted/60 p-4 text-sm", className)} role="note">
      <Info className="mt-0.5 size-4 shrink-0 text-primary" />
      <p className="text-muted-foreground">{t("common.backendMissing")}</p>
    </div>
  );
}
