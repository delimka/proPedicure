import { Suspense, useEffect } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PageLoader } from "@/components/feedback/page-loader";
import { revealAllSections } from "@/components/layout/deferred-sections";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLocale } from "@/hooks/use-locale-path";

function HashScroller() {
  const { hash, pathname, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    let id: string;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }
    window.scrollTo({ top: window.scrollY, left: window.scrollX, behavior: "instant" });
    revealAllSections();
    let frame = 0;
    let done = false;
    let previousTop = Number.NaN;
    let stableFrames = 0;
    const schedule = () => {
      if (!frame && !done) frame = requestAnimationFrame(scrollWhenReady);
    };
    const scrollWhenReady = () => {
      frame = 0;
      const target = document.getElementById(id);
      const pendingBeforeTarget =
        target &&
        [...document.querySelectorAll('[data-deferred], [aria-busy="true"]')].some(
          (pending) =>
            pending === target ||
            Boolean(pending.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING),
        );
      if (
        !target ||
        pendingBeforeTarget ||
        document.querySelector("[data-scroll-locked]") ||
        document.fonts.status === "loading"
      ) {
        previousTop = Number.NaN;
        stableFrames = 0;
        return;
      }

      const top = target.getBoundingClientRect().top + window.scrollY;
      stableFrames = Math.abs(top - previousTop) < 0.5 ? stableFrames + 1 : 0;
      previousTop = top;
      if (stableFrames < 2) return schedule();

      done = true;
      observer.disconnect();
      resizeObserver.disconnect();
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-scroll-locked", "data-deferred", "aria-busy"],
    });
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.getElementById("main") ?? document.body);
    document.fonts.addEventListener("loadingdone", schedule);
    document.fonts.addEventListener("loadingerror", schedule);
    schedule();
    return () => {
      done = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      document.fonts.removeEventListener("loadingdone", schedule);
      document.fonts.removeEventListener("loadingerror", schedule);
    };
  }, [hash, pathname, key]);
  return null;
}

function LanguageSync() {
  const lang = useLocale();
  const { i18n } = useTranslation();
  useEffect(() => {
    if (i18n.language !== lang) void i18n.changeLanguage(lang);
  }, [i18n, lang]);
  return null;
}

export function SiteLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
      {import.meta.env.SSR ? null : (
        <>
          <ScrollRestoration />
          <HashScroller />
          <LanguageSync />
        </>
      )}
    </div>
  );
}
