import { Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { isAllRevealed, subscribeToReveal } from "./deferred-sections";

interface DeferredSectionProps {
  id?: string;
  minHeight: string;
  children: ReactNode;
}

export function DeferredSection({ id, minHeight, children }: DeferredSectionProps) {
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
