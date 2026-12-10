import type Lenis from "lenis";
import { fireFirstInteraction } from "./on-first-interaction";

let active: Lenis | null = null;
const waiting: Array<(lenis: Lenis | null) => void> = [];

export function setActiveLenis(lenis: Lenis | null) {
  active = lenis;
  if (lenis) waiting.splice(0).forEach((resolve) => resolve(lenis));
}

export function getActiveLenis() {
  return active;
}

// lenis loads lazily; a jump requested before that waits for it briefly
function whenLenis(): Promise<Lenis | null> {
  if (active) return Promise.resolve(active);
  fireFirstInteraction();
  return new Promise((resolve) => {
    waiting.push(resolve);
    setTimeout(() => resolve(null), 800);
  });
}

// native smooth scrolling gets cut short while lenis runs, so page jumps go through it
export function scrollPageTo(target: HTMLElement | number) {
  const topOf = () =>
    typeof target === "number"
      ? target
      : target.getBoundingClientRect().top +
        window.scrollY -
        (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: topOf(), behavior: "instant" });
    return;
  }

  void whenLenis().then((lenis) => {
    if (!lenis) {
      window.scrollTo({ top: topOf(), behavior: "smooth" });
      return;
    }
    const start = topOf();
    lenis.scrollTo(start, {
      duration: 1.1,
      // content above may grow mid-flight (lazy images, data); settle on the real spot
      onComplete: () => {
        const end = topOf();
        if (Math.abs(end - start) > 2) lenis.scrollTo(end, { duration: 0.4 });
      },
    });
  });
}
