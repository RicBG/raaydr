import { useEffect, useRef, type RefObject } from "react";

/** True when the visitor asked for less motion. Safe on the server (false, so the markup is the finished page). */
export const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Adds `in` to the element once it is on screen, one time. Script adds `arm` first, which is what hides the finished
 * markup until then; without script, or with reduced motion, `arm` is never added and the element reads finished.
 */
export function useOnce<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (calm() || typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    el.classList.add("arm");
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        el.classList.add("in");
        io.disconnect();
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

/**
 * Pauses every CSS animation in a section while the section is off screen (row 9285 note D). It writes `data-off` on each
 * top level section of the page and `site-v2.css` holds the animations of anything inside one. A loop nobody can see costs
 * style recalculation and compositing for nothing, and this page has several (the marquee, the attention wave, the closing
 * mesh, the waveform bars). The attribute is not in React's markup, so a re-render never wipes it. Nothing here touches script
 * driven motion: those loops stop themselves off screen.
 */
export function usePauseOffscreen(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const parts = [...el.querySelectorAll<HTMLElement>("main > section, main > div")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute("data-off", !e.isIntersecting);
      },
      { rootMargin: "160px 0px" },
    );
    parts.forEach((p) => io.observe(p));
    return () => {
      io.disconnect();
      parts.forEach((p) => p.removeAttribute("data-off"));
    };
  }, [root]);
}
