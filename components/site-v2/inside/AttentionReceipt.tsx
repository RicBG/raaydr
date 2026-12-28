"use client";

/* eslint-disable @next/next/no-img-element -- the prototype's own ink wordmark, decoration inside a size container */

import { useEffect, useState } from "react";
import { CHAPTER_COLOURS } from "@/lib/attentionTally";

/*
 * THE ATTENTION ENGINE (row 9683 item 2), from the signed off prototype: the attention clock and the receipt, "the DNA of who we are".
 *
 * The clock is the pill that counts your attention in the corner of the site: four bars that breathe and the time you have spent.
 * The receipt is the till receipt that slides out of a slot, the same paper, the same jagged edge, the same ink wordmark and the same
 * Reenie Beanie thank you as `Receipt.tsx` on the home page, with each row's bar in the site's own chapter colours (`CHAPTER_COLOURS`).
 * Nothing is redrawn that the site already has; the paper is the site's `#rc` look in container units so it scales with the tile.
 *
 * The rows are an EXAMPLE, in plain words and not names (no artist, no service), and the drawing says so. The sums are the real
 * rule: the time on each row over the time on all of them. They are fixed sample values, never a measurement of the visitor.
 *
 * Motion is CSS only: the receipt slides out and the bars grow on a loop, the clock ticks once a second. `still` (a tile) and
 * reduced motion draw the finished receipt and a fixed time and move nothing. No canvas, nothing to release on unmount but the
 * interval, which is cleared.
 */

const EXAMPLE: readonly { k: string; t: string; pct: number; colour: string }[] = [
  { k: "Most played", t: "1:12", pct: 52, colour: CHAPTER_COLOURS["How it works"] },
  { k: "Played a lot", t: "0:34", pct: 25, colour: CHAPTER_COLOURS["Who it’s for"] },
  { k: "Now and then", t: "0:20", pct: 14, colour: CHAPTER_COLOURS["Get the app"] },
  { k: "A few plays", t: "0:12", pct: 9, colour: CHAPTER_COLOURS["Who we are"] },
];

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function AttentionReceipt({ still = false }: { still?: boolean }) {
  const [sec, setSec] = useState(still ? 138 : 0);

  useEffect(() => {
    if (still || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion is only readable in the browser, so the clock rests on a fixed time after mount
      setSec(138);
      return;
    }
    const id = window.setInterval(() => setSec((s) => (s + 1) % 600), 1000);
    return () => window.clearInterval(id);
  }, [still]);

  return (
    <div className={`iv iv-att${still ? " is-still" : ""}`}>
      <div className="clk">
        <i>
          <u />
          <u />
          <u />
          <u />
        </i>
        <span>
          <b>{mmss(sec)}</b> of your attention
        </span>
      </div>
      <div className="slot">
        <div className="paper">
          <div className="rc">
            <img src="/site-v2/img/word-ink.svg" alt="" />
            <p className="ti">An example attention receipt</p>
            <hr />
            {EXAMPLE.map((r, i) => (
              <div className="r" key={r.k} style={{ ["--i" as string]: i }}>
                <span>{r.k}</span>
                <span>{r.t}</span>
                <span>{r.pct}%</span>
                <em>
                  <u style={{ width: `${r.pct}%`, background: r.colour }} />
                </em>
              </div>
            ))}
            <hr />
            <div className="tt">
              <span>Attention paid</span>
              <span>2:18</span>
            </div>
            <p className="ty">thank you, for real</p>
          </div>
        </div>
      </div>
    </div>
  );
}
