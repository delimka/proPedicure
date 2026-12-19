import type Lenis from "lenis";

let active: Lenis | null = null;

export function setActiveLenis(lenis: Lenis | null) {
  active = lenis;
}

export function getActiveLenis() {
  return active;
}

export function scrollPageTo(target: HTMLElement | number) {
  const lenis = active;
  if (!lenis) {
    if (typeof target === "number") window.scrollTo({ top: target, behavior: "instant" });
    else target.scrollIntoView({ behavior: "instant" });
    return;
  }

  // automatic resizing is debounced and can still clamp jumps to the previous page
  lenis.reset();
  lenis.resize();
  lenis.scrollTo(target, {
    onComplete: () => {
      if (typeof target === "number" || !target.isConnected || active !== lenis) return;
      // account for content that changed height during the animation
      lenis.resize();
      lenis.scrollTo(target, { immediate: true });
    },
  });
}
