import { cn } from "@/lib/utils";
import type { LanguageCode } from "@/i18n/languages";

const flags: Record<LanguageCode, JSX.Element> = {
  et: (
    <>
      <rect width="30" height="7" fill="#0072CE" />
      <rect y="7" width="30" height="7" fill="#000" />
      <rect y="14" width="30" height="6" fill="#fff" />
    </>
  ),
  en: (
    <>
      <clipPath id="flag-gb">
        <rect width="30" height="20" />
      </clipPath>
      <g clipPath="url(#flag-gb)">
        <rect width="30" height="20" fill="#012169" />
        <path d="M0 0l30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
        <path d="M0 0l30 20M30 0L0 20" stroke="#C8102E" strokeWidth="1.6" />
        <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6" />
        <path d="M15 0v20M0 10h30" stroke="#C8102E" strokeWidth="3.4" />
      </g>
    </>
  ),
  ru: (
    <>
      <rect width="30" height="7" fill="#fff" />
      <rect y="7" width="30" height="6" fill="#0039A6" />
      <rect y="13" width="30" height="7" fill="#D52B1E" />
    </>
  ),
};

export function LanguageFlag({ code, className }: { code: LanguageCode; className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      aria-hidden="true"
      className={cn(
        "h-3.5 w-[1.3125rem] shrink-0 overflow-hidden rounded-[3px] ring-1 ring-black/10",
        className,
      )}
    >
      {flags[code]}
    </svg>
  );
}
