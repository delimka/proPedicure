import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

/** Title band for inner pages (booking, gallery, admin). */
export function PageHeader({ eyebrow, title, description, children, className }: PageHeaderProps) {
  return (
    <header className={cn("surface-wash border-b", className)}>
      <div className="container flex flex-col gap-6 py-12 sm:py-16 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">{title}</h1>
          {description ? <p className="text-base text-muted-foreground sm:text-lg">{description}</p> : null}
        </div>
        {children}
      </div>
    </header>
  );
}
