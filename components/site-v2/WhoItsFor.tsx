import type { CSSProperties } from "react";
import Link from "next/link";
import { WHO_PANELS, WHO_WORD_REPEATS } from "./whoPanels";

/*
 * WHO IT'S FOR (prototype v0.21 `#who`). Step 3, board rows 8824 and 8828.
 *
 * FOUR COLOUR PANELS ON ONE PINNED SCREEN, 4.6 SCREENS TALL. Each panel after the first opens as a
 * circle out of the middle of the one before it, with two rows of giant words behind a silhouette
 * and a short card. `SiteHome` owns every number that moves (clip, silhouette, the two rows, the
 * card fading in); this file only draws the markup, and the order of the children is what
 * `SiteHome` reads: `.mq` twice inside `.mw`, then `.sl`, then `.ct`.
 *
 * THE GIANT WORDS RUN UNBROKEN (Ric, 20 December, row 8712). Each row is the same word drawn
 * `WHO_WORD_REPEATS` times, and `SiteHome` shifts it left by less than one word at a time
 * (`whoRowShift`), so there is always a word under every pixel of the screen.
 *
 * ARIA. The words are decoration, so the two rows are `aria-hidden`; the card is the content.
 */
export default function WhoItsFor() {
  return (
    <section id="who" className="solid" data-k="Who it’s for" aria-label="Who RAAYDR is for">
      <div className="pin" id="wp">
        {WHO_PANELS.map((p) => (
          <div key={p.id} className="pn" data-who={p.id} style={{ background: p.c, "--c": p.c } as CSSProperties}>
            <div className="mw" aria-hidden="true">
              {[p.top, p.bottom].map((word, row) => (
                <div key={row} className="mq">
                  {Array.from({ length: WHO_WORD_REPEATS }, (_, i) => (
                    <span key={i}>{word}</span>
                  ))}
                </div>
              ))}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img loading="lazy" decoding="async" className="sl" src={`/site-v2/img/${p.sil}.webp`} alt="" />
            <div className="ct">
              <h3>{p.label}</h3>
              <p>{p.copy}</p>
              <Link className="sbtn ink" href={p.href}>
                See what you get
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
