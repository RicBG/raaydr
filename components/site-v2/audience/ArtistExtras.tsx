"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import {
  FIELD_MAX,
  REFERRAL_CURRENCIES,
  REFERRAL_PAID_FROM,
  SLIDER_MAX,
  clampReferred,
  listeners,
  money,
  referralFigures,
  referralRule,
  rewardLabel,
  type ReferralCurrency,
} from "@/lib/referralCalculator";
import { PLEDGES, PLEDGE_ANCHOR } from "@/lib/pledges";
import { calm, useOnce } from "./motion";
import TapeInlay from "../shared/TapeInlay";
import PlusBlock from "../shared/PlusBlock";
import { FOUNDING_COHORTS, PER_FAN, PRICING, SITE_ATTENTION_REGULARLY, floorToPence } from "@/lib/raaydrRates";

/*
 * WHAT /artists HAD ON LIVE AND THE FIRST SITE V2 PORT LEFT OUT (row 9237, Ric 12:24, 26 December: "the new audience
 * pages must carry the same level of content as live ... reuse or remix as much as we can, and find nice interactive
 * ways to get it all in"). Every word below is the live page's own (`app/artists/page.tsx` and `lib/pledges.ts` on
 * origin/main), apart from the labels on the controls. No sentence names a rival service. Every figure is read from
 * `lib/raaydrRates.ts`, `lib/referralCalculator.ts` or `lib/pledges.ts`; nothing is typed here as a rate.
 *
 * MOTION RULE FOR ALL FIVE PIECES: the server renders the finished state (a visitor without script, or with reduced
 * motion, reads every line, every pledge and every figure), and script only adds the movement. Nothing here moves
 * in React state on scroll: the pinned type moment writes one custom property per frame.
 */

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

/* ------------------------------------------------------------------------------------------------------------- */
/* "You didn't sign up to be a content creator."                                                                  */
/* ------------------------------------------------------------------------------------------------------------- */

/** The live body, split where its sentences split. The first four are struck through as the page scrolls. */
const CREATOR_LINES = ["Post more.", "Dance more.", "Do TikTok.", "Do Instagram."] as const;
const CREATOR_AFTER = ["Everything except make music.", "Because making music stopped paying."] as const;

/**
 * A pinned type moment. The section is tall, its inner block sticks for the length of it, and `--k` on each line (0 to 1)
 * is how far it has been struck through, written straight to the element each frame. Under reduced motion, and before
 * script runs, the section is the plain finished page: every line struck and the last line showing.
 */
export function ContentCreatorBeat() {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec || calm()) return;
    sec.classList.add("live");
    const lines = [...sec.querySelectorAll<HTMLElement>("[data-k]")];
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const run = Math.max(1, r.height - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / run));
      lines.forEach((el, i) => {
        const at = Number(el.dataset.at ?? i * 0.14);
        const span = Number(el.dataset.span ?? 0.12);
        el.style.setProperty("--k", String(Math.min(1, Math.max(0, (p - at) / span))));
      });
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      if (raf) cancelAnimationFrame(raf);
      sec.classList.remove("live");
    };
  }, []);

  return (
    <section id="beat" ref={secRef} className="solid lt" aria-labelledby="beat-h">
      <div className="bp">
        <h2 id="beat-h">You didn’t sign up to be a content creator.</h2>
        <p className="bl">
          {CREATOR_LINES.map((t, i) => (
            <span key={t}>
              {i > 0 && " "}
              <span className="ln" data-k data-at={0.08 + i * 0.13} data-span={0.12}>
                {t}
              </span>
            </span>
          ))}
          {CREATOR_AFTER.map((t, i) => (
            <span key={t}>
              {" "}
              <span className="ln ex2" data-k data-at={0.62 + i * 0.1} data-span={0.1}>
                {t}
              </span>
            </span>
          ))}
        </p>
        <p className="bw" data-k data-at={0.86} data-span={0.1}>
          RAAYDR pays for the music. Not the marketing.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------- */
/* Bring your fans: the referral slider                                                                           */
/* ------------------------------------------------------------------------------------------------------------- */

/** The worked example card on /artists, as the live page's referral slider. £, $ and € from where the artist is. */
export function ReferralCard() {
  const id = useId();
  const [referred, setReferred] = useState(200);
  const [currency, setCurrency] = useState<ReferralCurrency>("gbp");
  const f = useMemo(() => referralFigures(referred, currency), [referred, currency]);
  const fill = (Math.min(referred, SLIDER_MAX) / SLIDER_MAX) * 100;

  return (
    <div className="sp rc">
      <div className="rh">
        <label htmlFor={`${id}-s`}>Listeners you refer</label>
        <output htmlFor={`${id}-s ${id}-n`}>{referred.toLocaleString("en-GB")}</output>
      </div>
      <input
        id={`${id}-s`}
        type="range"
        min={0}
        max={SLIDER_MAX}
        step={1}
        value={Math.min(referred, SLIDER_MAX)}
        aria-valuetext={listeners(referred)}
        style={style({ "--fill": `${fill}%` })}
        onChange={(e) => setReferred(clampReferred(Number(e.target.value)))}
      />
      <div className="rn">
        <label htmlFor={`${id}-n`}>Or type a number</label>
        <input
          id={`${id}-n`}
          type="number"
          inputMode="numeric"
          min={0}
          max={FIELD_MAX}
          step={1}
          value={referred}
          onChange={(e) => setReferred(clampReferred(Number(e.target.value)))}
        />
      </div>
      <p className="rt">
        The slider goes to {SLIDER_MAX.toLocaleString("en-GB")}. The box does not stop there: there is no limit on how many
        listeners you can refer.
      </p>

      <div className="rcur" role="radiogroup" aria-label="Where you are">
        {REFERRAL_CURRENCIES.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={currency === c}
            onClick={() => setCurrency(c)}
          >
            {rewardLabel(c)} a month
          </button>
        ))}
      </div>

      <div className="rtot" aria-live="polite">
        <span>
          Referral money for {listeners(f.referred)}, while they stay subscribed
        </span>
        <b data-testid="referral-monthly">
          {money(f.monthlyMinor, currency)}
          <small>/month</small>
        </b>
        <em>{money(f.yearlyMinor, currency)} a year</em>
      </div>
      <p className="note">
        {referralRule(currency)} {REFERRAL_PAID_FROM} The yearly figure is if every one of them stays subscribed for the
        year.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------- */
/* Some things we'll put in writing                                                                               */
/* ------------------------------------------------------------------------------------------------------------- */

/** Riz's headline for /artists (row 9250, point 5). The shared `PLEDGE_HEADING` is the home page's and the live page's, and is left as it was. */
export const PLEDGE_HEADING_ARTISTS = "We put it in writing. So we can’t take it back.";

/**
 * The four pledges as the track list on a RAAYDR tape inlay, Side A (row 9285 note C; the signed page of row 9250 point 5 read as AI
 * design too). The shared `TapeInlay`. The id the home page deep links to (`#pledges`) is kept, and so are the words.
 */
export function PledgeCards() {
  return (
    <TapeInlay
      id={PLEDGE_ANCHOR}
      headingId="pledges-h"
      heading={PLEDGE_HEADING_ARTISTS}
      kicker="The RAAYDR promises, in writing"
      side="Side A"
      tracks={PLEDGES.map((p) => ({ title: p.title, body: p.body, accent: p.accent }))}
    />
  );
}

/* ------------------------------------------------------------------------------------------------------------- */
/* Streams are not what pays                                                                                      */
/* ------------------------------------------------------------------------------------------------------------- */

/**
 * TWO CROWDS, THE SAME BAR (row 9331 item 5, Ric 26 December 18:19: "an example, to show the idea" is not enough, the penny has
 * to drop). It started as a play counter that ran to 10,000 (row 9285 note B, "a calculator feels wrong"), and a counter shows
 * one fan. This shows two crowds of the same size side by side: 1,000 fans who each played you once and listened to nobody else
 * all month, and 1,000 who each played you 10,000 times and listened to nobody else. Each fan's month was all you, so the bar
 * is the same and so is the pay. The line under it is Ric's: "It's not the number of plays. It's how much of their listening
 * is you." A third, smaller note shows the other side: a fan who plays you a lot but listens to others more gives you only their
 * share.
 *
 * Nothing here is operated: it is read. NO MONEY FIGURE anywhere, shares only, true to the rule (the page's test fails on a
 * pound sign). The claim is worded "all of the artist money from their subscription goes to you", never "the lion's share": the
 * artist money is only part of what a listener pays (the `/for-listeners` receipt), and this is that part.
 *
 * The server renders the finished comparison. Script only arms the bars to fill once as the block scrolls in; reduced motion
 * keeps it finished. There is no loop.
 */
const CROWD = 1000;
const CROWDS = [
  { id: "a", tag: "Crowd A", plays: "1", per: "once" },
  { id: "b", tag: "Crowd B", plays: "10,000", per: "10,000 times" },
] as const;

function Crowd({ tag, plays, per }: (typeof CROWDS)[number]) {
  return (
    <div className="cr">
      <p className="pft">
        <em>//</em> {tag}
      </p>
      <p className="crh">
        {CROWD.toLocaleString("en-GB")} fans who each played you <b>{per}</b> and listened to nobody else all month.
      </p>
      <div className="pfr">
        <span>Plays of your song, per fan</span>
        <b data-testid="proof-plays">{plays}</b>
      </div>
      <div className="pfm">
        <span>Their month</span>
        <div className="pfb" role="img" aria-label="Their whole month is yours, however many times they play you">
          <u>
            <b>All yours</b>
          </u>
        </div>
      </div>
    </div>
  );
}

function CrowdsCompared() {
  const ref = useOnce<HTMLDivElement>(0.25);
  return (
    <div className="cmp" ref={ref}>
      <div className="crw">
        <Crowd {...CROWDS[0]} />
        <p className="same">
          <b>Same bar.</b> <b>Same pay.</b>
        </p>
        <Crowd {...CROWDS[1]} />
      </div>
      <p className="why">It’s not the number of plays. It’s how much of their listening is you.</p>
      <div className="oth">
        <p>
          A fan who plays you a lot but listens to other artists more gives you only their share of that month.
        </p>
        <div className="pfb sm" role="img" aria-label="A fan who listens to others more: only your share of their month is yours">
          <u>
            <b>Yours</b>
          </u>
          <i>
            <b>Everyone else</b>
          </i>
        </div>
      </div>
    </div>
  );
}

export function StreamsProof() {
  return (
    <section id="proof" className="solid lt" aria-labelledby="proof-h">
      <div className="g">
        <div>
          <h2 id="proof-h">Streams are not what pays.</h2>
          <p>
            There are no fake plays here. Take two crowds of the same size, where every fan listened to nobody else all month.
            It is the same pay, because each fan’s month was all you: all of the artist money from their subscription goes to
            you. It is attention, not streams.
          </p>
        </div>
        <CrowdsCompared />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------- */
/* RAAYDR+                                                                                                        */
/* ------------------------------------------------------------------------------------------------------------- */

/** EXAMPLE cities and fan counts for the preview, said to be examples on the card itself. Worth is the rates file's. */
const PREVIEW_CITIES = [
  { city: "London", fans: 120 },
  { city: "Manchester", fans: 84 },
  { city: "Lagos", fans: 61 },
  { city: "Atlanta", fans: 40 },
  { city: "Toronto", fans: 33 },
] as const;

const worth = (fans: number) =>
  `£${Math.floor(floorToPence((fans * PER_FAN.artist.standard * SITE_ATTENTION_REGULARLY) / 100)).toLocaleString("en-GB")}`;

export function PlusPreview({ dotsRef }: { dotsRef?: RefObject<HTMLCanvasElement | null> }) {
  const [pick, setPick] = useState(1);
  const ref = useOnce<HTMLDivElement>(0.25);
  const top = PREVIEW_CITIES[0].fans;
  const sel = PREVIEW_CITIES[pick];
  return (
    <PlusBlock
      dotsRef={dotsRef}
      kicker="For artists who want to know their crowd"
      copy={
        <p>
          The first {FOUNDING_COHORTS.artists} artists get it free, forever. Everyone after pays £{PRICING.plus.toFixed(2)} a
          month. See your fans by city, with attention share and what each one is worth. Then message the ones that
          matter: your top supporters, the people who found you last month, everyone in one town before you decide
          whether to book it.
        </p>
      }
      soon="Coming soon: live studio drop-ins. A way for your most loyal fans to sit in on sessions as they happen."
      preview={
        <div className="pv" ref={ref}>
          <div className="pvh">
            <b>Your fans by city</b>
            <span>Preview, example numbers</span>
          </div>
          <ul>
            {PREVIEW_CITIES.map((c, i) => (
              <li key={c.city} style={style({ "--i": i })}>
                <button type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>
                  <span className="cn">{c.city}</span>
                  <span className="cb" aria-hidden="true">
                    <u style={style({ "--w": `${(c.fans / top) * 100}%` })} />
                  </span>
                  <span className="cf">{c.fans} fans</span>
                  <span className="cw">{worth(c.fans)} a month</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="pvm" aria-live="polite">
            <span>Message the {sel.fans} fans in {sel.city}</span>
            <em>With RAAYDR+</em>
          </div>
        </div>
      }
    />
  );
}
