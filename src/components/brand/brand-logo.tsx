import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";

interface BrandLogoProps {
  className?: string;
  /** Hide the caption line in tight spaces. */
  compact?: boolean;
}

/** Horizontal lockup for the header: mark in a soft badge + wordmark. */
export function BrandLogo({ className, compact = false }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft ring-4 ring-primary/10">
        <BrandMark weight="bold" className="size-7 translate-y-px" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[1.35rem] font-semibold tracking-tight text-foreground">
          {siteConfig.name}
        </span>
        {compact ? null : (
          <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-muted-foreground">
            {siteConfig.tagline}
          </span>
        )}
      </span>
    </span>
  );
}
