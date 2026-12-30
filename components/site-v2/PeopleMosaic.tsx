"use client";

import { useEffect, useRef } from "react";
import { CLIP_DIR, DESKTOP_BARS, PHONE_BARS, type MosaicBar } from "./peopleMosaic";

/*
 * THE MOVING MOSAIC (row 10016, `docs/design/people-algorithm/locked.md`, LOCKED).
 *
 * Both layouts are drawn and CSS shows one: `.pm-phone` under 980px, `.pm-desk` from 980px up. Each is its own set of `<video>`
 * elements, so a tile never changes parent when the window is resized. Only the visible set is ever played.
 *
 * PLAYBACK, as the spec asks:
 *  - autoplay muted loop playsinline, with play() tried again on load, on first touch or scroll, on visibilitychange and on a light
 *    interval while a visible clip is paused (a phone in low power mode refuses autoplay, and sometimes refuses it on load);
 *  - paused while the section is off screen (IntersectionObserver), so 45 clips are not decoding while somebody reads the rest;
 *  - under prefers-reduced-motion: reduce nothing plays and the poster stays.
 * Each clip starts at a different point of its loop (the reference does the same) so the tiles are not in step.
 * No WebGL, no canvas, no View Transitions.
 */
function Bars({ bars, layout }: { bars: readonly MosaicBar[]; layout: "phone" | "desk" }) {
  return (
    <div className={`pm-${layout}`}>
      {bars.map((b, bi) => (
        <div
          key={bi}
          className="pm-bar"
          style={{ "--w": `${b.w}px`, "--h": `${b.h}px` } as React.CSSProperties}
        >
          <div
            className="pm-t"
            style={{ gridTemplateColumns: `repeat(${b.cols},1fr)`, gridTemplateRows: `repeat(${b.rows},1fr)` }}
          >
            {b.clips.map((c, ci) => (
              <video
                key={ci}
                src={`${CLIP_DIR}/c${c}.mp4`}
                poster={`${CLIP_DIR}/c${c}.jpg`}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                tabIndex={-1}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PeopleMosaic() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const videos = Array.from(el.querySelectorAll("video"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    let hidden = document.hidden;

    const shown = (v: HTMLVideoElement) => v.getClientRects().length > 0;
    const stagger = (v: HTMLVideoElement, i: number) => {
      if (v.dataset.pmStaggered || !isFinite(v.duration) || v.duration <= 0) return;
      v.dataset.pmStaggered = "1";
      try {
        v.currentTime = (i * 0.6) % v.duration;
      } catch {
        /* a clip that cannot seek simply starts at the beginning */
      }
    };
    const sync = () => {
      const run = onScreen && !hidden && !reduce.matches;
      videos.forEach((v) => {
        v.muted = true;
        v.setAttribute("muted", "");
        if (run && shown(v)) {
          if (v.paused) v.play().catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
        if (reduce.matches && v.currentTime !== 0) {
          try {
            v.currentTime = 0;
          } catch {
            /* the poster is showing either way */
          }
        }
      });
    };

    videos.forEach((v, i) => {
      if (v.readyState >= 1) stagger(v, i);
      else v.addEventListener("loadedmetadata", () => stagger(v, i), { once: true });
    });

    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        sync();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);

    const onVis = () => {
      hidden = document.hidden;
      sync();
    };
    const gesture = () => sync();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("load", sync);
    window.addEventListener("resize", sync);
    (["touchstart", "scroll"] as const).forEach((t) => window.addEventListener(t, gesture, { passive: true, once: true }));
    reduce.addEventListener("change", sync);
    const tick = window.setInterval(() => {
      if (onScreen && !hidden && !reduce.matches) sync();
    }, 2000);
    sync();

    return () => {
      io.disconnect();
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("load", sync);
      window.removeEventListener("resize", sync);
      (["touchstart", "scroll"] as const).forEach((t) => window.removeEventListener(t, gesture));
      reduce.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className="pm" ref={root} aria-hidden="true">
      <Bars bars={PHONE_BARS} layout="phone" />
      <Bars bars={DESKTOP_BARS} layout="desk" />
    </div>
  );
}
