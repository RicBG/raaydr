import { useEffect, useRef } from "react";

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
