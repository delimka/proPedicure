import { useEffect, type RefObject } from "react";
import { onFirstInteraction } from "@/components/motion/on-first-interaction";

// [data-depth] elements drift at different speeds while the hero scrolls away
export function useHeroParallax(scope: RefObject<HTMLElement | null>) {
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
          mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
            gsap.utils.toArray<HTMLElement>("[data-depth]", root).forEach((el) => {
              gsap.to(el, {
                yPercent: Number(el.dataset.depth),
                ease: "none",
                scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.4 },
              });
            });
          });
          revert = () => mm.revert();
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
