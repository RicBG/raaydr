"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import styles from "./ScrollPassage.module.css";

/**
 * One passage, one screen. The paragraphs are set as a single block of large type and every word
 * lights from dim to full as the page scrolls (scroll linked, not a timed reveal), row 9404 item 8.
 *
 * Wide screens: the block is pinned (position: sticky inside a taller track) so the words light up
 * while the screen holds still. A phone or a short window does not pin, because a passage that is
 * taller than the screen cannot be held still without fighting the scroll; the lighting is then linked
 * to the block moving up through the screen instead. Which of the two applies is read from the
 * computed position of the pinned layer, so the CSS media query is the only place it is decided.
 *
 * Reduced motion: every word is at full strength from the first paint and nothing is listening.
 * Without script it is also full, because the dimming is only ever set from here.
 */
type Props = {
  /** Plain text paragraphs, in order. Figures are interpolated by the caller from lib/raaydrRates. */
  paragraphs: string[];
  /** Accessible heading label for the region. */
  label: string;
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export default function ScrollPassage({ paragraphs, label }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    const stick = stickRef.current;
    if (!track || !stick) return;
    const words = Array.from(track.querySelectorAll<HTMLElement>("[data-w]"));
    if (reduced) {
      words.forEach((w) => w.style.removeProperty("--lit"));
      return;
    }
    const n = words.length;
    // A word takes a fifth of the passage to go from dim to full, so a run of words is always mid lighting.
    const span = 0.2;
    let raf = 0;

    const paint = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = track.getBoundingClientRect();
      const pinned = getComputedStyle(stick).position === "sticky";
      const p = pinned
        ? clamp(-r.top / Math.max(1, r.height - vh))
        : clamp((vh * 0.8 - r.top) / (r.height + vh * 0.3));
      for (let i = 0; i < n; i++) {
        const start = (i / n) * (1 - span);
        const lit = clamp((p - start) / span);
        words[i].style.setProperty("--lit", lit.toFixed(3));
      }
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, paragraphs]);

  return (
    <section ref={trackRef} className={styles.track} aria-label={label}>
      <div ref={stickRef} className={styles.stick}>
        <div className={`container ${styles.inner}`}>
          {paragraphs.map((para) => (
            <p key={para} className={styles.para}>
              {para.split(" ").map((word, i) => (
                <span key={i} data-w className={styles.word}>
                  {word}{" "}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
