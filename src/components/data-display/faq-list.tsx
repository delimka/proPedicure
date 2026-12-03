import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  q: string;
  a: string;
}

export function FaqList({ items, className }: { items: FaqItem[]; className?: string }) {
  return (
    <div className={cn("divide-y rounded-[1.75rem] border bg-card shadow-soft", className)}>
      {items.map((item) => (
        <details key={item.q} className="group px-6 sm:px-8">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left font-serif text-xl font-semibold [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown className="size-5 shrink-0 text-primary transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <p className="pb-6 leading-relaxed text-muted-foreground">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
