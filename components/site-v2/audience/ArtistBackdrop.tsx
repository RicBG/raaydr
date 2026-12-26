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

/** Fixed behind the pale sections: live's amber wave on cream, with the grain the shader carries. */
export function ArtistNoise() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(!calm()), []);
  return (
    <div className="nb" aria-hidden="true">
      {on && (
        <LazyMount eager persistent style={{ position: "absolute", inset: 0 }}>
          <PageSpectraNoise audience="artists" />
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
