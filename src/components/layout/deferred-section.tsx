import { Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { isAllRevealed, subscribeToReveal } from "./deferred-sections";

interface DeferredSectionProps {
  id?: string;
  minHeight: string;
  children: ReactNode;
}

function ClientDeferredSection({ id, minHeight, children }: DeferredSectionProps) {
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
      { rootMargin: "600px 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  const placeholder = (
    <div ref={ref} id={id} data-deferred="" style={{ minHeight }} aria-hidden="true" />
  );
  if (!visible) return placeholder;
  return <Suspense fallback={placeholder}>{children}</Suspense>;
}

// prerendered html gets every section so crawlers see the whole page
export function DeferredSection(props: DeferredSectionProps) {
  if (import.meta.env.SSR) return <Suspense fallback={null}>{props.children}</Suspense>;
  return <ClientDeferredSection {...props} />;
}
