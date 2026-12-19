import type Lenis from "lenis";
import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollPageTo, setActiveLenis } from "./page-scroll";

function setupScroll() {
  const reset = vi.fn();
  const resize = vi.fn();
  const scrollTo = vi.fn<Lenis["scrollTo"]>();
  const lenis = { reset, resize, scrollTo } as unknown as Lenis;
  setActiveLenis(lenis);
  return { reset, resize, scrollTo, lenis };
}

afterEach(() => setActiveLenis(null));

describe("scrollPageTo", () => {
  it("remeasures the destination page before Lenis can clamp the anchor to the old limit", () => {
    const { reset, resize, scrollTo, lenis } = setupScroll();
    const section = { isConnected: true } as HTMLElement;

    scrollPageTo(section);

    expect(reset).toHaveBeenCalledBefore(resize);
    expect(resize).toHaveBeenCalledBefore(scrollTo);
    expect(scrollTo.mock.calls[0][0]).toBe(section);
    scrollTo.mock.calls[0][1]?.onComplete?.(lenis);
    expect(scrollTo).toHaveBeenLastCalledWith(section, { immediate: true });
  });

  it("does not return to a section after navigating away", () => {
    const { scrollTo, lenis } = setupScroll();
    const section = { isConnected: true };
    scrollPageTo(section as HTMLElement);
    section.isConnected = false;
    scrollTo.mock.calls[0][1]?.onComplete?.(lenis);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it("uses the browser immediately when smooth scrolling is unavailable", () => {
    const scrollIntoView = vi.fn();
    scrollPageTo({ scrollIntoView } as unknown as HTMLElement);
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "instant" });
  });
});
