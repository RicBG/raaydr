"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";

/*
 * WHO DOES WHAT, as an audience switcher (row 9558 item 7a, Ric 28 December). It was four identical card grids and read as built
 * from a template. Now it speaks the home page's Who it's for language: picking an audience floods the stage under the switcher in that
 * colour with that audience's silhouette (keylined, as on the home page), and its three steps run left to right as one numbered line
 * with the step titles big. Listeners are selected first. On a phone the steps stack.
 *
 * THE SWITCHER IS FOUR PORTRAIT TILES (row 9576 item 1, Ric 28 December 14:47: he loves the mechanism and said the pills "look a bit vibe
 * coded"). Each tile is that audience's keylined silhouette with its name in Clash underneath, on the site's dot grain; the selected one
 * floods with its colour and lifts. The mechanism, the roles and the keys are exactly as they were. On a phone the four tiles scroll
 * sideways and snap.
 *
 * ALL FOUR PANELS ARE IN THE PAGE. The ones not showing carry `hidden`, so the words and every link out to the audience pages are
 * still in the markup for anyone who reads without script, and a search engine reads all four. A tablist: arrow keys move between
 * the pills, Home and End jump, and the selected one is the one tab stop.
 *
 * The colours and the figures' silhouettes come in as props from `HowItWorksPage`, which reads them from `whoPanels.ts`, so nothing
 * here can drift from the home page.
 */
export type HowWhoGroup = {
  key: string;
  colour: string;
  /** silhouette file in `public/site-v2/img`, no extension */
  sil: string;
  /** the pill */
  pill: string;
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
              <span className="hw-tf" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="hw-tsil" src={`/site-v2/img/${x.sil}.webp`} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="hw-tn">{x.pill}</span>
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
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="hw-sil" src={`/site-v2/img/${x.sil}.webp`} alt="" loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
