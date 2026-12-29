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

/**
 * SCROLL LIT STEPS (row 9591 item 7, Ric 28 December 15:36). A list whose rows light up as each one reaches the middle of the screen:
 * the row's number fills, an underline draws under its title in the audience colour and its words brighten. Rows above the line stay
 * lit; rows below wait. Script adds `arm` (which is what dims the rows that are not yet lit) and toggles `lit` per row on scroll. Without
 * script, or with reduced motion, `arm` is never added, so every row reads finished and fully lit. At the very bottom of the page every
 * row is lit, so a last row that can never reach the middle of the screen is not left waiting.
 */
export function useSteps<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calm() || typeof requestAnimationFrame === "undefined") return;
    const rows = [...el.children] as HTMLElement[];
    el.classList.add("arm");
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = innerHeight;
      const atEnd = scrollY + h >= document.documentElement.scrollHeight - 4;
      rows.forEach((r) => r.classList.toggle("lit", atEnd || r.getBoundingClientRect().top < h * 0.58));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      el.classList.remove("arm");
    };
  }, []);
  return ref;
}
