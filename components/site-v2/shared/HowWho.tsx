"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";

/*
 * WHO DOES WHAT, as an audience switcher (row 9558 item 7a, Ric 28 December). It was four identical card grids and read as built
 * from a template. Now it speaks the home page's Who it's for language: picking an audience floods the stage under the switcher in that
 * colour, and its three steps run left to right as one numbered line
 * with the step titles big. Listeners are selected first. On a phone the steps stack.
 *
 * THE SWITCHER IS FOUR PHOTO CARDS (row 9591 items 1 to 5, Ric 28 December 15:29, "yea agree lets get this in"; it replaces the
 * silhouette tiles of row 9576 item 1 on this page only). Each card is the audience's photo from the old Who it's for menu filling a
 * portrait card, with the small "I\u2019m a" line and the role bottom left in Clash, light on the image. REST is black and white and
 * dimmed; HOVER lifts the brightness and lets a hint of the audience colour in; SELECTED is full colour with a thin edge in the audience
 * colour, a light wash of it over the photo, and lifts a little; FOCUS VISIBLE is a ring in the audience colour. No dots, no pill
 * outlines. The mechanism, the roles and the keys are exactly as they were. Desktop: the four cards side by side across the content
 * width. Phone: the row scrolls sideways and snaps, cards about 132px wide, the first starting at the page margin.
 * The stage under the cards no longer carries a silhouette: the page has one picture language, the photos above.
 *
 * ALL FOUR PANELS ARE IN THE PAGE. The ones not showing carry `hidden`, so the words and every link out to the audience pages are
 * still in the markup for anyone who reads without script, and a search engine reads all four. A tablist: arrow keys move between
 * the pills, Home and End jump, and the selected one is the one tab stop.
 *
 * The colours come in as props from `HowItWorksPage`, which reads them from `whoPanels.ts`, so nothing
 * here can drift from the home page.
 */
export type HowWhoGroup = {
  key: string;
  colour: string;
  /** the tab's photo in `public/site-v2/img`, no extension: the same four photos the Who it's for menu cards carry */
  photo: string;
  /** the small line over the role, "I\u2019m a" or "I\u2019m an" */
  art: string;
  /** the role under it */
  role: string;
  name: string;
  line: string;
  href: string;
  cta: string;
  steps: [string, string][];
};

export default function HowWho({ groups }: { groups: HowWhoGroup[] }) {
  const [on, setOn] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const g = groups[on];

  const go = (i: number) => {
    const next = (i + groups.length) % groups.length;
    setOn(next);
    tabs.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(groups.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <section className="hw-who" aria-labelledby="hw-who-h">
      <div className="hw-whead container">
        <h2 id="hw-who-h" className="hw-h">
          Who does what
        </h2>
        <div className="hw-pills" role="tablist" aria-label="Pick who you are">
          {groups.map((x, i) => (
            <button
              key={x.key}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`hw-tab-${x.key}`}
              type="button"
              role="tab"
              aria-selected={i === on}
              aria-controls={`hw-panel-${x.key}`}
              tabIndex={i === on ? 0 : -1}
              className="hw-pill"
              style={{ "--c": x.colour } as CSSProperties}
              onClick={() => setOn(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="hw-ph" src={`/site-v2/img/${x.photo}.webp`} alt="" loading="lazy" decoding="async" />
              <span className="hw-tn">
                <em>{x.art}</em>
                <b>{x.role}</b>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="hw-stage" style={{ "--c": g.colour } as CSSProperties} data-who={g.key}>
        <div className="hw-sbox container">
          {groups.map((x, i) => (
            <div
              key={x.key}
              id={`hw-panel-${x.key}`}
              role="tabpanel"
              aria-labelledby={`hw-tab-${x.key}`}
              hidden={i !== on}
              className="hw-panel"
            >
              <div className="hw-lead">
                <p className="hw-name">{x.name}</p>
                <h3>{x.line}</h3>
                <Link className="hw-lk" href={x.href}>
                  {x.cta}
                </Link>
              </div>
              <ol className="hw-line">
                {x.steps.map(([t, d], n) => (
                  <li key={t}>
                    <span className="hw-n" aria-hidden="true">
                      {n + 1}
                    </span>
                    <b>{t}</b>
                    <span>{d}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
