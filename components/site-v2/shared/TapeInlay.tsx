"use client";

import type { CSSProperties } from "react";
import { useOnce } from "../audience/motion";

/*
 * THE TAPE INLAY (row 9285 note C, Ric 26 December 15:29: "We put it in writing" still reads as AI design, so the signed
 * page goes). The promises are the track list on the J-card of a RAAYDR tape: a folded card, the spine on the left, "Side A"
 * written on the card in the tape's hand, four numbered tracks. It is drawn in the Day One tape's own language and nowhere else: the artist tape's
 * shell colour for the spine (`--tape-artist` in the platform tokens, #B07C28), the near black tape ink (`--tape-script`,
 * #141210), the cream of the label, the mono type the platform uses for numbers, and the same hand (Reenie Beanie) the tape's
 * name is written in. The four colour stripes along the top are the four promises' own colours.
 *
 * Used by: `PledgeCards` on /artists. The words are the caller's (the pledges, word for word); nothing is typed here.
 * Styles are the `.ti` block in `audience.css`.
 *
 * Motion: the server renders the finished card. Script arms it and the four tracks come in one after another once, then
 * nothing moves. Reduced motion keeps it finished. There is no loop on this component.
 */

export type InlayTrack = { title: string; body: string; accent: string };

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

export default function TapeInlay({
  id,
  headingId,
  heading,
  kicker,
  side,
  tracks,
}: {
  /** the section id the rest of the site links to (`pledges`) */
  id: string;
  headingId: string;
  heading: string;
  /** the mono line on the card, without the leading `//` */
  kicker: string;
  /** the side of the tape, written by hand on the card: "Side A" */
  side: string;
  tracks: readonly InlayTrack[];
}) {
  const ref = useOnce<HTMLDivElement>(0.2);
  return (
    <section id={id} className="solid ti" aria-labelledby={headingId}>
      <h2 id={headingId}>{heading}</h2>
      <div className="jc" ref={ref}>
        <div className="jc-bands" aria-hidden="true">
          {tracks.map((t) => (
            <i key={t.title} style={style({ "--a": t.accent })} />
          ))}
        </div>
        <div className="jc-spine" aria-hidden="true">
          <b>RAAYDR</b>
        </div>
        <div className="jc-main">
          <p className="jc-top">
            <span className="jc-k" aria-hidden="true">
              <em>//</em> {kicker}
            </span>
            <span className="jc-side">{side}</span>
          </p>
          <ol>
            {tracks.map((t, i) => (
              <li key={t.title} style={style({ "--i": i, "--a": t.accent })}>
                <span className="jc-no" aria-hidden="true">
                  A{i + 1}
                </span>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
