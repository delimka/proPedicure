import { useEffect, useRef, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { Link } from "@/components/navigation/localized-link";
import { Button } from "@/components/ui/button";
import { onFirstInteraction } from "@/components/motion/on-first-interaction";

// left footprint, toes up
const SOLE =
  "M25 23C32 23 36.5 28.5 35.5 36.5C34.6 43.5 30 47.5 27.5 53.5C25.8 58 27.8 63 28.6 69C29.8 79 25.5 87.5 18.5 87.5C11.5 87.5 7.5 81.5 8 73.5C8.5 65.5 10.5 58.5 9.6 50C8.7 41 7.5 31 12 26.5C15.5 23 20 23 25 23Z";
const TOES = [
  { cx: 29.5, cy: 12, rx: 5, ry: 6.6 },
  { cx: 20.6, cy: 9.6, rx: 3.1, ry: 3.9 },
  { cx: 14.4, cy: 12.3, rx: 2.7, ry: 3.4 },
  { cx: 9.4, cy: 16.6, rx: 2.4, ry: 3 },
  { cx: 5.6, cy: 22.4, rx: 2, ry: 2.6 },
];

interface Trail {
  count: number;
  aspect: number;
  from: [number, number];
  to: [number, number];
  curve: number;
  gap: number;
}

// a walk from the bottom left curving up to the right; positions in % of the pinned viewport
function walk({ count, aspect, from, to, curve, gap }: Trail) {
  const [x0, y0] = from;
  const [x1, y1] = to;
  return Array.from({ length: count }, (_, i) => {
    const left = i % 2 === 0;
    const side = left ? -1 : 1;
    const t = i / (count - 1);
    const heading = Math.atan2(
      -(y0 - y1) * curve * Math.max(t, 0.05) ** (curve - 1),
      (x1 - x0) * aspect,
    );
    return {
      left,
      x: x0 + (x1 - x0) * t - (Math.sin(heading) * side * gap) / aspect,
      y: y0 - (y0 - y1) * t ** curve + Math.cos(heading) * side * gap,
      angle: 90 + (heading * 180) / Math.PI + side * 7,
    };
  });
}

const trails = [
  {
    className: "hidden md:block",
    steps: walk({ count: 10, aspect: 1.6, from: [5, 86], to: [90, 34], curve: 1.6, gap: 3.5 }),
  },
  {
    className: "md:hidden",
    steps: walk({ count: 8, aspect: 0.46, from: [14, 95], to: [80, 66], curve: 1.3, gap: 1.6 }),
  },
];

function FootprintSymbols() {
  return (
    <svg className="absolute size-0" aria-hidden="true">
      <symbol id="scene-foot-l" viewBox="0 0 40 90">
        <path d={SOLE} />
        {TOES.map(({ cx, cy, rx, ry }) => (
          <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} />
        ))}
      </symbol>
      <symbol id="scene-foot-r" viewBox="0 0 40 90">
        <use href="#scene-foot-l" transform="translate(40 0) scale(-1 1)" />
      </symbol>
    </svg>
  );
}

function Footprint({ mirrored }: { mirrored: boolean }) {
  return (
    <svg viewBox="0 0 40 90" className="size-full" fill="currentColor" aria-hidden="true">
      <use href={mirrored ? "#scene-foot-r" : "#scene-foot-l"} />
    </svg>
  );
}

function useStepsTimeline(scope: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    let cancelled = false;
    let revert = () => {};

    const stopWaiting = onFirstInteraction(() => {
      void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
        ([{ gsap }, { ScrollTrigger }]) => {
          if (cancelled) return;
          gsap.registerPlugin(ScrollTrigger);
          const mm = gsap.matchMedia(root);
          mm.add("(prefers-reduced-motion: no-preference)", () => {
            const q = gsap.utils.selector(root);
            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6 },
            });
            tl.fromTo(
              q(".scene-word"),
              { opacity: 0.16 },
              { opacity: 1, stagger: 0.35, duration: 0.6 },
              0,
            );
            // each print lands bright, then settles back as the walk moves on
            q(".scene-trail").forEach((trail) => {
              const prints = gsap.utils.toArray<HTMLElement>(".scene-step", trail);
              const spacing = 2.9 / prints.length;
              prints.forEach((step, i) => {
                const at = 0.1 + i * spacing;
                tl.fromTo(
                  step,
                  { opacity: 0, scale: 1.35 },
                  { opacity: 1, scale: 1, ease: "power2.out", duration: 0.25 },
                  at,
                ).to(step, { opacity: 0.45, duration: 0.5 }, at + spacing * 2);
              });
            });
            tl.fromTo(
              q(".scene-cta"),
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, duration: 0.6 },
            ).to({}, { duration: 0.6 });
          });

          // lazy sections above change height after load; keep trigger positions honest
          let frame = 0;
          const resize = new ResizeObserver(() => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => ScrollTrigger.refresh());
          });
          resize.observe(document.body);

          revert = () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            mm.revert();
          };
        },
      );
    });

    return () => {
      cancelled = true;
      stopWaiting();
      revert();
    };
  }, [scope]);
}

export function StepsScene() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  useStepsTimeline(section);
  const words = t("stepsScene.statement").split(" ");

  return (
    <section
      ref={section}
      className="relative bg-primary text-primary-foreground motion-safe:h-[200vh] dark:bg-secondary dark:text-foreground"
    >
      <div className="relative flex min-h-[36rem] items-center overflow-hidden py-24 motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:py-0">
        <FootprintSymbols />
        {trails.map((trail) => (
          <div
            key={trail.className}
            aria-hidden="true"
            className={`scene-trail pointer-events-none absolute inset-0 ${trail.className}`}
          >
            {trail.steps.map((step, i) => (
              <div
                key={i}
                className="absolute w-[clamp(1.2rem,2.1vw,2rem)] -translate-x-1/2 -translate-y-1/2"
                style={
                  {
                    left: `${step.x}%`,
                    top: `${step.y}%`,
                    rotate: `${step.angle}deg`,
                  } as CSSProperties
                }
              >
                <div className="scene-step aspect-[40/90] text-primary-foreground/50 dark:text-primary/70">
                  <Footprint mirrored={!step.left} />
                </div>
              </div>
            ))}
          </div>
        ))}

        <div className="container relative -mt-[12vh]">
          <h2 className="max-w-5xl text-5xl font-medium leading-[1.02] sm:text-7xl lg:text-8xl">
            {words.map((word, i) => (
              <span key={i} className="scene-word">
                {i < words.length - 1 ? `${word} ` : word}
              </span>
            ))}
          </h2>
          <div className="scene-cta mt-10">
            <Button
              asChild
              size="lg"
              className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
            >
              <Link to="/booking">
                {t("hero.primaryCta")} <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
