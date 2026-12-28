"use client";

import { useEffect, useRef } from "react";

/*
 * THE FRONT ROW CROWD (row 9683 item 1), ported from the signed off site prototype (v0.6), not redrawn.
 *
 * What the prototype does, and what this keeps: five rows of nine silhouettes, drawn only from the signed off set (s01, s02, s06,
 * s08, s12, s13, s14) as masks, so each one is a dark body with a warm rim of light. You start at the back. A camera walks forward
 * through the rows: each row grows as it comes near, slides off to one side (left, then right, alternating) as it passes you, and
 * fades. When the crowd has gone the Front Row card drops in on its rope, the real artist page card from the app.
 *
 * The numbers are the prototype's own (`main.js`, the `front` scene): row i sits at depth z = i + 1 - cam * 0.98, is drawn while
 * 0.1 < z < 4.2, scale 1 / (z * 0.62 + 0.28), sideways pass (1 - P(z, 0.1, 0.62)) squared times 0.42 of the width, opacity P(z, 0.1,
 * 0.36) * (1 - P(z, 3.2, 4.2)), with cam = 5.6 * (io(P(p, 0.05, 0.78)) * 0.35 + P(p, 0.05, 0.78) * 0.65). The prototype scrubs `p` with
 * the scroll; a tile and a stage cannot scroll, so here `p` runs on a slow loop and holds on the card before it starts again.
 *
 * Phone rule from the 126 crash job: no WebGL and no canvas. This is DOM and CSS masks only, so there is nothing to release on
 * unmount except the animation frame, which is cancelled. The loop also stops while the drawing is off screen or the tab is hidden.
 * `still` draws one frame and never moves (tiles, and anyone who asks for reduced motion).
 *
 * All of it is decoration, so it is `aria-hidden`; the feature's words carry the meaning.
 */

const SIL = ["13", "02", "06", "14", "08", "12", "01"] as const;
const ROWS = 5;
const PER_ROW = 9;
/** seconds the crowd takes to part, how long the card is held, and the fade before it starts again */
const WALK = 8.5;
const HOLD = 3;
const FADE = 0.7;
/** the frame a still draws: mid walk, with the heading up and the crowd close */
const STILL_P = 0.56;

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const P = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const mix = (a: number, b: number, x: number) => a + (b - a) * x;
const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const spr = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x));

/** which silhouette, how far down, and which way it faces: the prototype's own arithmetic, so the crowd is the same every time */
const figure = (r: number, i: number) => ({
  sil: SIL[(i * 3 + r * 5) % SIL.length],
  drop: ((i * 37 + r * 23) % 13) - 2,
  flip: (i + r) % 3 ? 1 : -1,
});

type Els = { rows: HTMLElement[]; head: HTMLElement; card: HTMLElement; root: HTMLElement };

function frame(els: Els, p: number, t: number, width: number, fade: number) {
  const k = P(p, 0.05, 0.78);
  const c = io(k) * 0.35 + k * 0.65;
  const cam = c * 5.6;
  els.rows.forEach((d, i) => {
    const z = i + 1 - cam * 0.98;
    const vis = z > 0.1 && z < 4.2;
    d.style.visibility = vis ? "visible" : "hidden";
    if (!vis) return;
    const s = 1 / (z * 0.62 + 0.28);
    const dir = i % 2 ? 1 : -1;
    const pass = 1 - P(z, 0.1, 0.62);
    d.style.transform = `translateX(${dir * pass * pass * width * 0.42 + Math.sin(t * 0.8 + i) * 4}px) scale(${s})`;
    d.style.opacity = String(P(z, 0.1, 0.36) * (1 - P(z, 3.2, 4.2)) * fade);
  });
  els.head.style.transform = `scale(${0.82 + 0.34 * c})`;
  els.head.style.opacity = String((1 - P(p, 0.7, 0.78)) * fade);
  const u = spr(P(p, 0.74, 0.96));
  els.card.style.opacity = p > 0.73 ? String(fade) : "0";
  els.card.style.transform = `translate(-50%,${mix(-190, -54, u)}%) rotate(${Math.sin(t * 1.3) * 1.6 * (1 - P(p, 0.9, 1) * 0.3) + (1 - u) * 9}deg)`;
}

export default function FrontRowCrowd({ still = false }: { still?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const head = headRef.current;
    const card = cardRef.current;
    const rows = rowRefs.current.filter((r): r is HTMLDivElement => !!r);
    if (!root || !head || !card || rows.length !== ROWS) return;
    const els: Els = { root, head, card, rows };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = root.clientWidth || 600;

    if (still || reduce) {
      frame(els, still ? STILL_P : 1, 0, width, 1);
      return;
    }

    let raf = 0;
    let onScreen = true;
    let hidden = document.hidden;
    let t0 = performance.now();
    const total = WALK + HOLD + FADE;

    const tick = (now: number) => {
      raf = 0;
      if (!onScreen || hidden) return;
      const t = (now - t0) / 1000;
      const lap = t % total;
      const p = Math.min(1, lap / WALK);
      const fade = lap > WALK + HOLD ? 1 - (lap - WALK - HOLD) / FADE : 1;
      frame(els, p, t, width, fade);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && onScreen && !hidden) {
        t0 = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const io2 = new IntersectionObserver((e) => {
      onScreen = e[0]?.isIntersecting ?? true;
      if (onScreen) start();
    });
    io2.observe(root);
    const ro = new ResizeObserver(() => {
      width = root.clientWidth || width;
    });
    ro.observe(root);
    const vis = () => {
      hidden = document.hidden;
      if (!hidden) start();
    };
    document.addEventListener("visibilitychange", vis);
    start();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io2.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [still]);

  return (
    <div className="iv iv-fr" ref={rootRef}>
      <span className="fr-head" ref={headRef}>
        Front Row
      </span>
      <div className="fr-crowd">
        {Array.from({ length: ROWS }, (_, r) => (
          <div
            className="fr-row"
            key={r}
            ref={(el) => {
              rowRefs.current[r] = el;
            }}
            style={{ zIndex: 9 - r }}
          >
            {Array.from({ length: PER_ROW }, (_, i) => {
              const f = figure(r, i);
              return (
                <i
                  key={i}
                  style={{
                    ["--m" as string]: `url(/site-v2/img/s${f.sil}.webp)`,
                    transform: `translateY(${f.drop}%) scaleX(${f.flip})`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="fr-card" ref={cardRef}>
        <i />
        {/* eslint-disable-next-line @next/next/no-img-element -- decoration inside a size container; the file is the prototype's own, served from /public */}
        <img src="/site-v2/img/frontrow.webp" alt="" width={1200} height={1023} loading="lazy" decoding="async" />
      </div>
    </div>
  );
}
