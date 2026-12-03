import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** Full round emblem (vector). `tone="light"` for use on dark/green surfaces. */
export function BrandEmblem({ className, tone = "brand" }: { className?: string; tone?: "brand" | "light" }) {
  return (
    <img
      src={tone === "light" ? "/brand/emblem-light.svg" : "/brand/emblem.svg"}
      alt={`${siteConfig.name} — ${siteConfig.tagline}`}
      width={3072}
      height={2976}
      className={cn("h-auto select-none", className)}
      draggable={false}
    />
  );
}
