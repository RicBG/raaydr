"use client";

/* eslint-disable @next/next/no-img-element -- silhouettes from the prototype, decoration inside a size container */

import { useEffect, useRef } from "react";

/*
 * WILD CARD (row 9683 item 3), ported from the signed off prototype's Wild Card scene, not redrawn.
 *
 * The prototype is a blue page with "Wild Card" set huge, a hand of three colour cards, each a genre with a silhouette from the
 * signed off set standing in it, and a "How wild?" slider underneath. Slide it and the hand is dealt again (the three cards turn over
 * and come back as new genres in new colours), while the letters of the word start to shake: the further you go the harder they
 * move and the more colour they take. The four levels, their words, their genres and their colours are the prototype's own (`LV`).
 *
 * The prototype lets the scroll move the slider. A tile and a stage cannot scroll, so the slider walks itself from Close to home
 * to Fully wild and back on a slow loop. `still` (a tile) and reduced motion draw one dealt hand, one level, with the letters at a
 * fixed, lightly shaken frame, and never move.
 *
 * The letter motion is the prototype's own arithmetic (translate, rotate, skew and scale by sin and cos of w = t * (1 + x * 2.2) +
 * i * 1.7, scaled by k = x squared), written to inline transforms by one animation frame loop. No canvas and no WebGL; the frame is
 * cancelled on unmount and the loop stops while the drawing is off screen or the tab is hidden.
 */

type Level = { name: string; line: string; genres: readonly string[]; colours: readonly string[] };
const LV: readonly Level[] = [
  { name: "Close to home", line: "New artists in the sound you play most.", genres: ["R&B & Soul", "Neo soul", "Slow jams"], colours: ["#e585ac", "#b79bff", "#f0b25a"] },
  { name: "A step out", line: "Same feel, a genre next door.", genres: ["Jazz", "Gospel", "Afrobeats"], colours: ["#3fc8d6", "#f2d16b", "#3bce7b"] },
  { name: "Further", line: "Genres barely in your listening.", genres: ["Dancehall & Reggae", "Garage", "House"], colours: ["#ffb02e", "#7fe0ff", "#ff7bd0"] },
  { name: "Fully wild", line: "Corners you have never played.", genres: ["Jungle", "Drone metal", "Cumbia"], colours: ["#c8ff3f", "#ff5a36", "#5af0c0"] },
];
const SIL = ["13", "02", "06", "14", "08", "12", "01"] as const;
const sil = (l: number, i: number) => SIL[(l * 3 + i * 5 + 1) % SIL.length];
const ROTATE = [-9, 1, 10];
const LIFT = [3, -2, 4];
const STEP_MS = 2600;
const STILL_LEVEL = 2;

const mix = (a: number, b: number, x: number) => a + (b - a) * x;
const LETTERS = [..."Wild"];
const LETTERS2 = [..."Card"];

/** the card's place for a level: the prototype's fan, in container units so it scales with the drawing */
const place = (l: number, i: number) =>
  `translateX(${(i - 1) * 20}cqmin) translateY(${LIFT[i] * (1 + l * 0.3)}%) rotate(${ROTATE[i] + (l - 1) * (i - 1) * 2.4}deg)`;

export default function WildCardHand({ still = false }: { still?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const fill = useRef<HTMLSpanElement>(null);
  const title = useRef<HTMLElement>(null);
  const line = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    const wd = word.current;
    const hand = cards.current.filter((c): c is HTMLDivElement => !!c);
    if (!el || !wd || hand.length !== 3) return;
    const spans = [...wd.querySelectorAll<HTMLElement>("span")];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const letters = (x: number, t: number) => {
      const k = x * x;
      spans.forEach((s, i) => {
        const w = t * (1 + x * 2.2) + i * 1.7;
        s.style.transform = `translate(${Math.sin(w) * k * 16}%,${Math.cos(w * 1.2) * k * 24}%) rotate(${Math.sin(w * 0.7 + i) * k * 34}deg) skewX(${Math.sin(w * 0.9) * k * 26}deg) scale(${1 + Math.sin(w * 1.1) * k * 0.22},${1 + Math.cos(w) * k * 0.42})`;
        s.style.color = k > 0.02 ? `hsl(${200 + i * 45 + t * 60 * k} ${k * 100}% ${mix(96, 70, k)}%)` : "";
      });
    };
    const text = (l: number) => {
      if (title.current) title.current.textContent = LV[l].name;
      if (line.current) line.current.textContent = LV[l].line;
    };
    const dealt = (l: number) =>
      hand.forEach((d, i) => {
        d.style.background = LV[l].colours[i];
        const b = d.querySelector("b");
        if (b) b.textContent = LV[l].genres[i];
        const img = d.querySelector("img");
        if (img) img.src = `/site-v2/img/s${sil(l, i)}.webp`;
        d.style.transform = place(l, i);
      });

    if (still || reduce) {
      text(STILL_LEVEL);
      dealt(STILL_LEVEL);
      letters(STILL_LEVEL / 3, 1.3);
      if (fill.current) fill.current.style.width = `${(STILL_LEVEL / 3) * 100}%`;
      return;
    }

    let level = 0;
    let target = 0;
    let eased = 0;
    let raf = 0;
    let onScreen = true;
    let hidden = document.hidden;
    const timers: number[] = [];
    let dir = 1;

    const deal = (l: number) => {
      level = l;
      text(l);
      hand.forEach((d, i) => {
        d.style.transitionDelay = `${i * 55}ms`;
        d.style.transform = `translateX(${(i - 1) * 10}cqmin) rotateY(90deg) scale(.9)`;
        timers.push(
          window.setTimeout(() => {
            if (level !== l) return;
            d.style.background = LV[l].colours[i];
            const b = d.querySelector("b");
            if (b) b.textContent = LV[l].genres[i];
            const img = d.querySelector("img");
            if (img) img.src = `/site-v2/img/s${sil(l, i)}.webp`;
            d.style.transform = place(l, i);
          }, 230 + i * 55),
        );
      });
    };

    const tick = (now: number) => {
      raf = 0;
      if (!onScreen || hidden) return;
      eased += (target - eased) * 0.12;
      letters(eased / 3, now / 1000);
      if (fill.current) fill.current.style.width = `${(eased / 3) * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!raf && onScreen && !hidden) raf = requestAnimationFrame(tick);
    };

    deal(0);
    const step = window.setInterval(() => {
      if (!onScreen || hidden) return;
      let n = level + dir;
      if (n > 3 || n < 0) {
        dir = -dir;
        n = level + dir;
      }
      target = n;
      deal(n);
    }, STEP_MS);

    const io = new IntersectionObserver((e) => {
      onScreen = e[0]?.isIntersecting ?? true;
      if (onScreen) start();
    });
    io.observe(el);
    const vis = () => {
      hidden = document.hidden;
      if (!hidden) start();
    };
    document.addEventListener("visibilitychange", vis);
    start();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearInterval(step);
      timers.forEach((t) => window.clearTimeout(t));
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [still]);

  return (
    <div className="iv iv-wc" ref={root}>
      <div className="wl" ref={word}>
        <div>
          {LETTERS.map((x, i) => (
            <span key={i}>{x}</span>
          ))}
        </div>
        <div>
          {LETTERS2.map((x, i) => (
            <span key={i}>{x}</span>
          ))}
        </div>
      </div>
      <div className="hand">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            ref={(c) => {
              cards.current[i] = c;
            }}
            style={{ background: LV[0].colours[i], transform: place(0, i) }}
          >
            <b>{LV[0].genres[i]}</b>
            <img src={`/site-v2/img/s${sil(0, i)}.webp`} alt="" width={600} height={800} loading="lazy" decoding="async" />
          </div>
        ))}
      </div>
      <div className="wc">
        <div className="tx">
          <strong ref={title}>{LV[0].name}</strong>
          <em ref={line}>{LV[0].line}</em>
        </div>
        <div className="sl">
          <span className="en">
            <span>Close to home</span>
            <span>Fully wild</span>
          </span>
          <span className="tr">
            <span className="fi" ref={fill} />
          </span>
        </div>
      </div>
    </div>
  );
}
