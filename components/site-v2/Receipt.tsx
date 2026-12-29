"use client";

/* eslint-disable @next/next/no-img-element -- the prototype's own ink wordmark, sized by its CSS */

import { useSyncExternalStore } from "react";
import {
  CHAPTER_COLOURS,
  CHAPTER_COLOUR_FALLBACK,
  attentionPaid,
  mmss,
  receiptView,
  type Tally,
} from "@/lib/attentionTally";

/*
 * "YOU'VE BEEN PAYING THIS WHOLE TIME." (`#receipt`, prototype v0.21, board row 8838).
 *
 * A till receipt that slides out of a slot as you scroll into it, listing where your attention went on this
 * page, and what your artist money would split into if this had been your month on RAAYDR. The tally is
 * `lib/attentionTally.ts`; `SiteHome` feeds it every frame and calls `publish` about once a second while the
 * receipt is near, which is the only time this re-draws. The slide is `SiteHome`'s scroll loop moving `#rc`.
 *
 * Counted in the browser. Nothing is saved or sent, and the page says so under the heading.
 *
 * ROW 9817 item 4: the handwritten sign off at the very foot of the slip ("thank you, for real") is gone, Ric's call from his
 * desktop pass. Nothing else on the receipt changed.
 */
export default function Receipt({ tally }: { tally: Tally }) {
  useSyncExternalStore(tally.subscribe, tally.version, () => 0);
  /* five rows on a phone or a short window, seven otherwise: read at draw time, so it follows a rotation */
  const compact = typeof window !== "undefined" && (innerWidth <= 760 || innerHeight < 760);
  const view = receiptView(tally.chapters(), compact ? 5 : 7);

  return (
    <section id="receipt" className="solid" aria-label="Your attention receipt">
      <div className="pin">
        <div className="tx">
          <h2>You’ve been paying this whole time.</h2>
          <p>
            We clocked where your attention went on this page. If this was your month on RAAYDR, that’s exactly how
            your artist money would split.
          </p>
          <p className="note">Counted in your browser. Nothing is saved or sent.</p>
        </div>
        <div id="slot">
          <div>
            <div id="rc">
              <img src="/site-v2/img/word-ink.svg" alt="RAAYDR" />
              <p style={{ marginTop: 10, fontSize: 16, lineHeight: 1.35 }}>Your attention receipt</p>
              <hr />
              {view.rows.length === 0 ? (
                <div className="r">
                  <span>Scroll up and have a look around</span>
                </div>
              ) : (
                view.rows.map((r) => (
                  <div className="r" key={r.k}>
                    <span>{r.k}</span>
                    <span>{mmss(r.t)}</span>
                    <span>{r.pct}%</span>
                    <i>
                      <u style={{ width: `${r.pct}%`, background: CHAPTER_COLOURS[r.k] ?? CHAPTER_COLOUR_FALLBACK }} />
                    </i>
                  </div>
                ))
              )}
              <hr />
              <div className="tt">
                <span>Attention paid</span>
                <span>{attentionPaid(view.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
