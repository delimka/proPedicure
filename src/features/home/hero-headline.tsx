export function HeroHeadline({ lead, accent }: { lead: string; accent: string }) {
  return (
    <h1 className="text-5xl font-semibold leading-[0.98] sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
      <span className="inline-block max-w-full">{lead}</span>{" "}
      <em className="relative inline-block max-w-full font-medium text-primary">
        {accent}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 24"
          preserveAspectRatio="none"
          className="hero-title-underline pointer-events-none absolute -bottom-[0.19em] left-0 h-[0.2em] w-full"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <path pathLength="1" d="M4 16C78 4 216 4 355 10M72 21C165 13 266 15 322 17" />
        </svg>
      </em>
    </h1>
  );
}
