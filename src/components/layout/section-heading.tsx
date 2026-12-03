import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn("max-w-2xl space-y-4", align === "center" && "mx-auto text-center", className)}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="text-4xl font-semibold leading-[1.05] sm:text-5xl">{title}</h2>
      {description ? (
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>
      ) : null}
    </Reveal>
  );
}
