"use client";

import type { CSSProperties } from "react";
import { TASTEMAKER_DAY_ONE_PLACES } from "@/lib/siteAudienceFigures";
import { useOnce } from "./motion";
import TapeRows from "../shared/TapeRows";

/*
 * WHAT LIVE /tastemakers HAS AND THE FIRST SITE V2 PORT LEFT OUT (row 9237, Ric 12:24, 26 December). The words are live's own
 * (`app/tastemakers/page.tsx` on origin/main); no sentence names a rival service, and the one number, the places, is read
 * from `lib/siteAudienceFigures.ts` where its source is written down. Every piece is drawn finished in the server markup;
 * script only arms the movement and reduced motion never does.
 */

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

const POINTS = [
  ["A ringfenced fund.", "The tastemaker fund is carved out before anything else. It exists only to reward taste."],
  ["Reputation that compounds.", "Every early call you get right builds a track record everyone can see."],
  ["Real influence.", "No playlist payola. Your picks rise because people rate them."],
] as const;

/**
 * Live's three numbered points, as the same scroll lit steps the other four audience pages use for their lists (row 9651 item D,
 * Ric via Riz: "the tastemakers section to match the other audience pages"). It was a signed sheet of paper with stamps, which no other
 * page has. It is `TapeRows` now, so the structure, type, divider lines, numbering and spacing are the one component's, and the
 * numbers are in the page's orchid. The words are live's own, unchanged, including the line "Not follower counts..." as the heading
 * and "What the tastemaker fund is for" over it. Unsigned: these describe how the fund works, they are not promises.
 */
export function TastemakerPoints() {
  return (
    <TapeRows
      id="tp"
      headingId="tp-h"
      heading="Not follower counts. Not industry connections. Ears."
      kicker="What the tastemaker fund is for"
      items={POINTS}
    />
  );
}

/** "No one can buy their way onto your list." One bold line, then live's body, its words coming in one at a time. */
export function NoBuyLine() {
  const ref = useOnce<HTMLElement>(0.35);
  const words = "No one can buy their way onto your list.".split(" ");
  return (
    <section id="nobuy" ref={ref} className="solid lt" aria-labelledby="nobuy-h">
      <h2 id="nobuy-h" aria-label="No one can buy their way onto your list.">
        {words.map((w, i) => (
          <span key={i} aria-hidden="true" style={style({ "--i": i })}>
            {w}{" "}
          </span>
        ))}
      </h2>
      <p>
        Tastemakers rise because people rate their picks, not because someone paid for placement. Every pick public, every
        track record visible. Your name means something here.
      </p>
      <p className="nbn">You&apos;ve done this for free your whole life. Time to do it somewhere that pays.</p>
    </section>
  );
}

/**
 * "100 Day One tastemaker places." A hundred seats, all open, and no count (Riz, row 9267 point 2): the seats used to fill
 * as the section scrolled into view and a counter ran up to "100 OF 100", which reads as every place taken. Nobody has
 * taken one, and no surface implies an audience that does not exist, so the seats are drawn as the places they are and
 * nothing moves or counts. The number is the cap, read from production (`TASTEMAKER_DAY_ONE_PLACES`).
 *
 * ROW 9591 ITEM 12 (Ric, 28 December 15:38): a small ILLUSTRATIVE animation of places being taken. The seats fill one by one in a scattered order with a soft
 * pop in the tastemaker colour, hold, clear and start again, gently. It is CSS only and never a count: the markup is still a hundred open seats, nothing says
 * how many are taken or left, and there are no names or faces. Reduced motion keeps the static open grid.
 */
export function SeatGrid() {
  const total = TASTEMAKER_DAY_ONE_PLACES;

  return (
    <section id="seats" className="solid" aria-labelledby="seats-h">
      <div className="g">
        <div>
          <h2 id="seats-h">{total} Day One tastemaker places.</h2>
          <p>Every seat we add divides the same fund, so we are not adding many.</p>
          <p className="b">Nothing comes back to us.</p>
          <p>Any part of the tastemaker fund nobody earns goes to the artists. It never comes back to us.</p>
        </div>
        <div className="sg">
          <div className="st" role="img" aria-label={`${total} seats`}>
            {Array.from({ length: total }, (_, i) => (
              <i key={i} style={style({ "--i": (i * 37) % total })} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
