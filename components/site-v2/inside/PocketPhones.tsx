"use client";

/* eslint-disable @next/next/no-img-element -- the prototype's own phone screens, laid out in container units */

import { useEffect, useId, useRef, useState } from "react";
import { SAMPLE_WAVE_BOUNDS, SAMPLE_WAVE_PATH } from "../pocketCurve";

/*
 * THE PHONES (row 9683 item 4), from "RAAYDR in your pocket" in the signed off prototype: three phones, the front one full size and
 * its neighbours tipped behind it, each a real screen of the app. Signal and Fan Wall are the prototype's own screenshots
 * (`sigscreen.webp`, `fanwall.webp`). The player is `player3.webp` with the attention wave drawn over it from the site's own sample
 * curve (`pocketCurve.ts`, Look A, row 8724): the wave fills in as the song plays, the playhead crosses it, and "Replayed most" appears
 * once it passes the peak. The curve is a drawing of the shape, not a measurement of a track.
 *
 * Each Inside feature that lives on a phone puts its own phone in front (`focus`) and the other two behind. On a stage and a page the
 * three take turns at the front every five seconds, as they do on the home page, so the player and its wave come round. `still` (a tile)
 * and reduced motion hold the feature's own phone at the front with the wave part drawn, and never move.
 *
 * DOM and CSS only: no WebGL, no canvas. The playhead is written straight to the DOM by one animation frame that is cancelled on unmount
 * and stops while the drawing is off screen or the tab is hidden.
 */

export type Phone = "signal" | "fan-wall" | "player";
const ORDER: readonly Phone[] = ["signal", "player", "fan-wall"];
const CYCLE_MS = 5200;

function Wave({ uid, rect, head, pill, time }: { uid: string; rect: React.RefObject<SVGRectElement | null>; head: React.RefObject<SVGLineElement | null>; pill: React.RefObject<HTMLElement | null>; time: React.RefObject<HTMLElement | null> }) {
  const { x0, x1, top, bottom } = SAMPLE_WAVE_BOUNDS;
  const area = `${SAMPLE_WAVE_PATH} L${x1},${bottom} L${x0},${bottom} Z`;
  return (
    <>
      <img src="/site-v2/img/player3.webp" alt="" width={900} height={1841} loading="lazy" decoding="async" />
      <svg className="aw" viewBox="0 0 900 1841" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}u`} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3a1632" />
            <stop offset="1" stopColor="#2a1238" />
          </linearGradient>
          <linearGradient id={`${uid}p`} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#e270ce" />
            <stop offset="1" stopColor="#8424a0" />
          </linearGradient>
          <clipPath id={`${uid}c`}>
            <rect ref={rect} x="0" y="1200" width="300" height="300" />
          </clipPath>
        </defs>
        <path d={area} fill={`url(#${uid}u)`} />
        <path d={SAMPLE_WAVE_PATH} fill="none" stroke="#5e3458" strokeWidth="2" />
        <g clipPath={`url(#${uid}c)`}>
          <path d={area} fill={`url(#${uid}p)`} />
          <path d={SAMPLE_WAVE_PATH} fill="none" stroke="#ffb4f0" strokeWidth="2.5" />
        </g>
        <line ref={head} x1="300" y1="1290" x2="300" y2="1407" stroke="#ffe6ff" strokeWidth="3" />
        <text x="450" y="1488" textAnchor="middle" fill="#6f6b78" fontFamily="SpaceM,monospace" fontSize="21" letterSpacing="1.5">
          WHERE LISTENERS LOCK IN
        </text>
      </svg>
      <em className="rp" ref={pill}>
        Replayed most · 1:50
      </em>
      <b className="tm" ref={time}>
        1:24
      </b>
    </>
  );
}

export default function PocketPhones({ focus, still = false }: { focus: Phone; still?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const rect = useRef<SVGRectElement>(null);
  const head = useRef<SVGLineElement>(null);
  const pill = useRef<HTMLElement>(null);
  const time = useRef<HTMLElement>(null);
  const start = ORDER.indexOf(focus);
  const [now, setNow] = useState(start);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const { x0, x1 } = SAMPLE_WAVE_BOUNDS;
    const draw = (pr: number) => {
      const x = x0 + pr * (x1 - x0);
      rect.current?.setAttribute("width", String(x));
      head.current?.setAttribute("x1", String(x));
      head.current?.setAttribute("x2", String(x));
      pill.current?.classList.toggle("on", pr > 0.79);
      const s = Math.round(pr * 145);
      if (time.current) time.current.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };
    if (still || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(0.82);
      return;
    }
    let raf = 0;
    let onScreen = true;
    let hidden = document.hidden;
    let stamp = performance.now();
    const frame = (n: number) => {
      raf = 0;
      if (!onScreen || hidden) return;
      draw(0.08 + (((n / 1000) % 32) / 32) * 0.84);
      if (n - stamp > CYCLE_MS) {
        stamp = n;
        setNow((v) => (v + 1) % 3);
      }
      raf = requestAnimationFrame(frame);
    };
    const go = () => {
      if (!raf && onScreen && !hidden) {
        stamp = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver((e) => {
      onScreen = e[0]?.isIntersecting ?? true;
      if (onScreen) go();
    });
    io.observe(el);
    const vis = () => {
      hidden = document.hidden;
      if (!hidden) go();
    };
    document.addEventListener("visibilitychange", vis);
    go();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [still]);

  const slot = (p: Phone) => `s${(ORDER.indexOf(p) - now + 3) % 3}`;
  return (
    <div className="iv iv-ph" ref={root}>
      <div className={`pp ${slot("signal")}`}>
        <img src="/site-v2/img/sigscreen.webp" alt="" width={700} height={1521} loading="lazy" decoding="async" />
      </div>
      <div className={`pp pl ${slot("player")}`}>
        <Wave uid={uid} rect={rect} head={head} pill={pill} time={time} />
      </div>
      <div className={`pp ${slot("fan-wall")}`}>
        <img src="/site-v2/img/fanwall.webp" alt="" width={700} height={1521} loading="lazy" decoding="async" />
      </div>
    </div>
  );
}
