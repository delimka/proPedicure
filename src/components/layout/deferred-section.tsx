import { Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { isAllRevealed, subscribeToReveal } from "./deferred-sections";

interface DeferredSectionProps {
  children: ReactNode;
}

function ClientDeferredSection({ children }: DeferredSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const forced = useSyncExternalStore(subscribeToReveal, isAllRevealed);
  const visible = near || forced;

  useEffect(() => {
    if (visible || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: `${window.innerHeight}px 0px` },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  // only the loaded section should be a scroll target for React Router
  const placeholder = <div ref={ref} data-deferred="" className="min-h-svh" aria-hidden="true" />;
  if (!visible) return placeholder;
  return <Suspense fallback={placeholder}>{children}</Suspense>;
}

// prerendered html gets every section so crawlers see the whole page
export function DeferredSection(props: DeferredSectionProps) {
  if (import.meta.env.SSR) return <Suspense fallback={null}>{props.children}</Suspense>;
  return <ClientDeferredSection {...props} />;
}
