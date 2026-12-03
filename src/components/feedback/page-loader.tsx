import { BrandMark } from "@/components/brand/brand-mark";

export function PageLoader() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <BrandMark weight="bold" className="size-12 animate-pulse text-primary/70" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
