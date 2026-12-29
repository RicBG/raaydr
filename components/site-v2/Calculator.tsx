"use client";

/* eslint-disable @next/next/no-img-element -- the prototype's own mark, sized by its CSS */

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import {
  CALC_FANS,
  CALC_LEVELS,
  CALC_NOTE_PER_STREAM,
  CALC_NOTE_PLAN_PRICE,
  CALC_START_SHARE,
  calcFigures,
  pounds,
} from "@/lib/siteHomeFigures";

/*
 * "ATTENTION PAYS. HERE'S HOW MUCH." (`#money`, prototype v0.21, board row 8838).
 *
 * A fan slider and three "how much do they play this artist" levels, and what those fans pay one artist in
 * a month on RAAYDR against a per stream platform. Every figure is `calcFigures` in
 * `lib/siteHomeFigures.ts`, which reads the rates file: nothing is typed here. The two big words behind it
 * (`.bk`) and the darkening wash (`.dk`) are moved by `SiteHome`'s scroll loop, not by React.
 *
 * `variant="artist"` is the same calculator on `/artists` (row 9235, Ric 12:20: after the top form, before "Meet the
 * people who keep you on repeat"). The home page's two scroll driven pieces are left out because only `SiteHome`'s
 * loop moves them: the big outlined words (`.bk`) and the darkening wash (`.dk`, which darkens the home page's
 * "What artists earn" section as you reach it). The button goes to the page's own form (`#join-top`) rather than the
 * home page's, and the "For artists" link is dropped because the visitor is already there. Figures, slider and levels
 * are the same code, so the two pages cannot disagree.
 *
 * It is server rendered at the prototype's example (2,000 fans, "Regularly", £2,136) so a visitor without
 * script still reads a true sentence, and the controls are native: a range input and a radio group.
 */
export default function Calculator({ variant = "home" }: { variant?: "home" | "artist" }) {
  const artist = variant === "artist";
  const [fans, setFans] = useState<number>(CALC_FANS.start);
  const [share, setShare] = useState<number>(CALC_START_SHARE);
  const f = calcFigures(fans, share);
  const fill = ((fans - CALC_FANS.min) / (CALC_FANS.max - CALC_FANS.min)) * 100;

  return (
    <section id="money" className={artist ? "solid ac" : "solid"} data-k="The maths" aria-label="What attention pays">
      {!artist && (
        <>
          <i className="dk" aria-hidden="true" />
          <div className="bk" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i}>Attention pays Attention pays</div>
            ))}
          </div>
        </>
      )}
      <div className="g">
        <div>
          <h2>Attention pays. Here’s how much.</h2>
          <p style={{ marginTop: 22, maxWidth: "25em" }}>
            Slide it. This is what one artist earns from fans who play them.
          </p>
          <label htmlFor="f1">
            <span>Fans listening</span>
            <b id="f1o">{fans.toLocaleString("en-GB")}</b>
          </label>
          <input
            id="f1"
            type="range"
            min={CALC_FANS.min}
            max={CALC_FANS.max}
            step={CALC_FANS.step}
            value={fans}
            onChange={(e) => setFans(Number(e.target.value))}
            style={
              {
                "--tr": artist
                  ? `linear-gradient(90deg,#15151a ${fill}%,rgba(21,21,26,.2) ${fill}%)`
                  : `linear-gradient(90deg,#fff ${fill}%,rgba(20,0,70,.45) ${fill}%)`,
              } as CSSProperties
            }
          />
          <p style={{ marginTop: 30 }}>How much do they play this artist?</p>
          <div className="lv" role="radiogroup" aria-label="How much they play this artist">
            {CALC_LEVELS.map((l) => (
              <button
                key={l.label}
                type="button"
                role="radio"
                aria-checked={l.share === share}
                onClick={() => setShare(l.share)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="cmh">What those fans pay one artist in a month</p>
          <div className="cm">
            <div className="r ra">
              <span className="nm">
                <img loading="lazy" decoding="async" src="/site-v2/img/mark.svg" alt="" />
                On RAAYDR
              </span>
              <output id="mo" htmlFor="f1">
                {pounds(f.raaydr)}
              </output>
              <i className="br">
                <b id="bra" style={{ width: `${f.barRaaydr}%` }} />
              </i>
            </div>
            <div className="r el">
              <span className="nm">Elsewhere</span>
              <b id="mel">{pounds(f.elsewhere)}</b>
              <i className="br">
                <b id="brb" style={{ width: `${f.barElsewhere}%` }} />
              </i>
            </div>
          </div>
          <p className="cmx">
            That’s <span className="mxn">{f.multiple}</span> times more for the same fans. To earn{" "}
            <span>{pounds(f.raaydr)}</span> elsewhere, they’d need{" "}
            <b>
              <span>{f.streamsNeeded.toLocaleString("en-GB")}</span> plays
            </b>{" "}
            a month.
          </p>
          <div className="bts" style={{ justifyContent: "flex-start", marginTop: 26 }}>
            {artist ? (
              <a className="sbtn ink" href="#join-top">
                Sign up now
              </a>
            ) : (
              <>
                <Link className="sbtn bone" href="/#join" data-to="join">
                  Sign up now
                </Link>
                <Link className="lk" href="/artists">
                  For artists
                </Link>
              </>
            )}
          </div>
          <p className="note" style={{ opacity: 0.9, maxWidth: "36em" }}>
            An estimate on the {CALC_NOTE_PLAN_PRICE} plan. The Elsewhere figure is modelled, not measured: it assumes
            each fan plays the artist <span>{f.playsPerFan}</span> times a month at around {CALC_NOTE_PER_STREAM} a play.
            Real earnings depend on who listens and for how long.
          </p>
        </div>
      </div>
    </section>
  );
}
