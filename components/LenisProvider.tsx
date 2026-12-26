"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scrollBus } from "@/lib/scrollBus";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Smooth scrolling is OFF on the home page. The new home page (components/site-v2) is a scroll driven
 * scene, ported from a prototype that runs on native scroll, and every line of it is timed against
 * the real scroll position. Lenis lags behind that position by design, which is exactly why the
 * scene looked a beat late on the first build (Riz, row 8818, answer 3). Every other page keeps it.
 *
 * It is keyed on the pathname so that going from /artists to / by a link turns it off, and back on.
 */
export const LENIS_OFF_ON = [
  "/",
  // the five audience pages (components/site-v2/audience) are the same kind of scroll driven scene
  "/for-listeners",
  "/artists",
  "/tastemakers",
  "/producers",
  "/songwriters",
] as const;

export default function LenisProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return; // native scrolling; ScrollTrigger works against it directly
    }
    if ((LENIS_OFF_ON as readonly string[]).includes(pathname)) {
      return; // the home page scene runs on native scroll
    }

    // Tuned for a weighty-but-responsive "luxury" glide: a slightly lower lerp
    // than the 0.1 default adds glide/inertia without feeling laggy, and a
    // wheelMultiplier just under 1 makes each notch land more deliberately.
    // (syncTouch left off so mobile keeps native touch, which reads smoother.)
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });

    lenis.on("scroll", () => {
      scrollBus.velocity = lenis.velocity;
      ScrollTrigger.update();
    });

    const raf = (time: number) => {
      lenis.raf(time * 1000);
      // Lenis only emits scroll while moving; decay the bus when idle.
      scrollBus.velocity = lenis.velocity;
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Same-page hash links (nav CTA, footer) scroll through Lenis; a native
    // jump would be fought by its animation loop.
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href*="#"]'
      );
      if (!anchor) return;
      const url = new URL(anchor.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const target = document.querySelector<HTMLElement>(url.hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -20 });
    };
    document.addEventListener("click", onClick);

    window.__lenis = lenis;

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete window.__lenis;
      scrollBus.velocity = 0;
    };
  }, [pathname]);

  return <>{children}</>;
}
