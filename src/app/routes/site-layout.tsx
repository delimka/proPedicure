import { Suspense, useEffect } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { PageLoader } from "@/components/feedback/page-loader";
import { revealAllSections } from "@/components/layout/deferred-sections";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

function HashScroller() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    revealAllSections();
    const started = performance.now();
    let frame = 0;
    const scrollWhenReady = () => {
      const target = document.getElementById(id);
      const pending = document.querySelector("[data-deferred]");
      if (target && (!pending || performance.now() - started > 2000)) {
        target.scrollIntoView({ behavior: "smooth" });
      } else if (performance.now() - started < 2500) {
        frame = requestAnimationFrame(scrollWhenReady);
      }
    };
    frame = requestAnimationFrame(scrollWhenReady);
    return () => cancelAnimationFrame(frame);
  }, [hash, pathname]);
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
      <ScrollRestoration getKey={(location) => location.pathname} />
      <HashScroller />
    </div>
  );
}
