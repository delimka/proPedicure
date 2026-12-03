import { cn } from "@/lib/utils";
import { BRAND_MARK_PATH, BRAND_MARK_VIEWBOX } from "./brand-mark-path";

interface BrandMarkProps {
  className?: string;
  /** Thickens the hairline drawing so it stays legible at small sizes. */
  weight?: "regular" | "bold";
  title?: string;
}

/** The heart-of-two-feet mark from the studio logo, drawn in `currentColor`. */
export function BrandMark({ className, weight = "regular", title }: BrandMarkProps) {
  return (
    <svg
      viewBox={BRAND_MARK_VIEWBOX}
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        d={BRAND_MARK_PATH}
        fill="currentColor"
        fillRule="evenodd"
        stroke="currentColor"
        strokeWidth={weight === "bold" ? 26 : 8}
        strokeLinejoin="round"
      />
    </svg>
  );
}
