import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import "lenis/dist/lenis.css";
import { getActiveLenis, setActiveLenis } from "./page-scroll";
import { onFirstInteraction } from "./on-first-interaction";

export function SmoothScroll() {
  const { pathname } = useLocation();

  // a wheel glide still in flight would drag the new page away from the top
  useLayoutEffect(() => {
    getActiveLenis()?.reset();
  }, [pathname]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let cleanup = () => {};

    const stopWaiting = onFirstInteraction(() => {
      void import("lenis").then(({ default: LenisClass }) => {
        if (cancelled) return;
        const lenis = new LenisClass({
          autoRaf: true,
          lerp: 0.12,
          allowNestedScroll: true,
          prevent: (node) => node.closest("[role='dialog'], [data-lenis-prevent]") !== null,
        });

        // radix dialogs lock the body; the page under them must not move
        const sync = () => {
          if (document.body.hasAttribute("data-scroll-locked")) lenis.stop();
          else lenis.start();
        };
        const observer = new MutationObserver(sync);
        observer.observe(document.body, {
          attributes: true,
          attributeFilter: ["data-scroll-locked"],
        });

        setActiveLenis(lenis);
        cleanup = () => {
          observer.disconnect();
          setActiveLenis(null);
          lenis.destroy();
        };
      });
    });

    return () => {
      cancelled = true;
      stopWaiting();
      cleanup();
    };
  }, []);

  return null;
}
