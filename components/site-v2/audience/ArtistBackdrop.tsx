"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type CSSProperties } from "react";
import LazyMount from "@/components/LazyMount";
import { calm } from "./motion";

/*
 * THE BACKGROUNDS /artists BORROWS FROM LIVE (row 9250, points 2, 4 and 8, Ric 13:53: "Don't just make it up. Look for the
 * effect."). Nothing here is drawn new:
 *
 * - `PageSpectraNoise` is live's own page background (`components/PageSpectraNoise.tsx`, mounted by `AudiencePage` inside
 *   `.noiseBg`: fixed, behind everything, transparent outside the wave). It is the soft, grainy, amber wave on live's cream.
 *   The pale sections here are transparent over it, which is how live's page reads, and the platform's grainy surfaces are
 *   the same family (`grain-tile.webp` under a multiply, `globals.css` `body::after`).
 * - The closing field is NOT `LiquidGradient`. Row 9275 (Riz, on a real GPU): its shader cancels to a flat grey with purple at the
 *   edges, and nothing on live uses it. It is a slow CSS mesh of the site's own colours instead (see `JoinGradient`).
 *
 * The grain is WebGL and loads only in the browser, through the same `LazyMount` live uses, so the server markup is the static
 * stand-in (a flat wash) and a visitor with reduced motion, or without WebGL, keeps that stand-in.
 */
const PageSpectraNoise = dynamic(() => import("@/components/PageSpectraNoise"), { ssr: false });

/**
 * Fixed behind the pale sections: live's amber wave on cream, with the grain the shader carries.
 *
 * ONE CANVAS AT A TIME (row 9285 note D, Ric: "make sure we're not killing speed"). The hero's film is a WebGL canvas and the
 * RAAYDR+ block's dots are another. Both sit on opaque sections, so while either is on screen this background is behind
 * something solid: it is held (the last frame stays on the canvas, nothing is rebuilt) and runs again when they have gone.
 * The film and the dots stop themselves off screen already, so at most one of the three is drawing at any moment.
 */
export function ArtistNoise() {
  const [on, setOn] = useState(false);
  const [held, setHeld] = useState(false);
  /* ROW 9651 ITEM B: the grain is built AFTER the page has settled, not in the same breath as the page change. It used to start the moment
     /artists mounted, which is when the browser is also changing page, running the page's own effects and starting the film, and the
     shader that follows is the heaviest thing on the site. Wait for the first paint (800 ms), then for an idle moment (at most 2 s more).
     The server markup is the static wash, so nothing is missing while it waits. */
  useEffect(() => {
    if (calm()) return;
    let cancelled = false;
    let idleId = 0;
    const start = () => {
      if (!cancelled) setOn(true);
    };
    const timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(start, { timeout: 2000 });
      else start();
    }, 800);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
    };
  }, []);
  useEffect(() => {
    if (!on || typeof IntersectionObserver === "undefined") return;
    const solid = ["#pw", "#plus"].map((q) => document.querySelector(q)).filter((el): el is Element => !!el);
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      setHeld(seen.size > 0);
    });
    solid.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [on]);
  return (
    <div className="nb" aria-hidden="true">
      {on && (
        <LazyMount eager persistent style={{ position: "absolute", inset: 0 }}>
          <PageSpectraNoise audience="artists" paused={held} resolutionScale={0.55} />
        </LazyMount>
      )}
    </div>
  );
}

/**
 * The closing field (row 9275): a slow mesh of the site's own colours, from `globals.css` and `site-v2.css` (the RAAYDR violet,
 * and the audience colours: amber, orchid, cyan). Every layer is a fully opaque, saturated colour that fades to
 * transparent over a violet base, so no grey or neutral is ever in the field. It is plain CSS, so it looks the same on every GPU, and under
 * reduced motion it simply holds still.
 */
export function JoinGradient() {
  return (
    <div className="jg" aria-hidden="true">
      <i className="jg1" />
      <i className="jg2" />
      <i className="jg3" />
    </div>
  );
}

const WAVE = 56;
/** the attention wave as a row of bars (the shape of the mark in the nav), drawn along the foot of a section. Heights are a fixed sum of sines, so the server and the browser agree. */
export function AttentionWave() {
  return (
    <div className="aw" aria-hidden="true">
      {Array.from({ length: WAVE }, (_, i) => {
        const h = 22 + 34 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11 + 1)) + 14 * Math.abs(Math.sin(i * 0.9));
        return <i key={i} style={{ "--h": `${Math.round(h)}%`, "--d": `${(i % 14) * 0.17}s` } as CSSProperties} />;
      })}
    </div>
  );
}
