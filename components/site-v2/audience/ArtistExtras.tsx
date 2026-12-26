"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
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
import { PLEDGES, PLEDGE_ANCHOR, PLEDGE_HEADING } from "@/lib/pledges";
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

const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Adds `in` to the element once it is on screen, one time. Without script or with reduced motion it is already `in`. */
function useOnce<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (calm() || typeof IntersectionObserver === "undefined") {
      el.classList.add("in");
      return;
    }
    el.classList.add("arm");
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        el.classList.add("in");
        io.disconnect();
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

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

/** The four pledges, each stamped onto the page in turn. The ids the home page deep links to (`#pledges`) are kept. */
export function PledgeCards() {
  const ref = useOnce<HTMLDivElement>(0.25);
  return (
    <section id={PLEDGE_ANCHOR} className="solid" aria-labelledby="pledges-h">
      <h2 id="pledges-h">{PLEDGE_HEADING}</h2>
      <div className="pl" ref={ref}>
        {PLEDGES.map((p, i) => (
          <article key={p.title} className="pc" style={style({ "--i": i, "--a": p.accent })}>
            <span className="st" aria-hidden="true">
              <b>In writing</b>
              <i>{String(i + 1).padStart(2, "0")}</i>
            </span>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------- */
/* Streams are not what pays                                                                                      */
/* ------------------------------------------------------------------------------------------------------------- */

const PLAYS = [
  { key: "once", label: "Plays a song once", plays: 1 },
  { key: "many", label: "Plays it 1,000 times", plays: 1000 },
] as const;

/** A fan who plays nothing but you, in pounds a month, from the rates file. The same number whatever the plays. */
const FAN_WORTH = `£${PER_FAN.artist.standard.toFixed(2)}`;

export function StreamsProof() {
  const [pick, setPick] = useState<(typeof PLAYS)[number]["key"]>("once");
  const plays = PLAYS.find((p) => p.key === pick)!.plays;
  const ref = useOnce<HTMLDivElement>(0.3);
  return (
    <section id="proof" className="solid lt" aria-labelledby="proof-h">
      <div className="g">
        <div>
          <h2 id="proof-h">Streams are not what pays.</h2>
          <p>
            Your share comes from a fan’s attention, and a fan is worth the same whether they play you once or a
            thousand times. There is no number of plays that turns a fake account into a profit. That is not a policy we
            enforce. It is arithmetic.
          </p>
        </div>
        <div className="pf" ref={ref}>
          <div className="pfk" role="radiogroup" aria-label="How often the fan plays you">
            {PLAYS.map((p) => (
              <button
                key={p.key}
                type="button"
                role="radio"
                aria-checked={pick === p.key}
                onClick={() => setPick(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="pfr">
            <span>Plays</span>
            <b data-testid="proof-plays">{plays.toLocaleString("en-GB")}</b>
            <i aria-hidden="true">
              <u style={style({ "--w": `${Math.max(1.5, Math.sqrt(plays / 1000) * 100)}%` })} />
            </i>
          </div>
          <div className="pfr w">
            <span>What the fan is worth to you, a month</span>
            <b data-testid="proof-worth">{FAN_WORTH}</b>
            <i aria-hidden="true">
              <u style={style({ "--w": "100%" })} />
            </i>
          </div>
          <p className="pfn" aria-live="polite">
            {pick === "once" ? "One play, a fan who plays nothing but you." : "A thousand plays, the same fan."} The same number.
          </p>
        </div>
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

export function PlusPreview() {
  const [pick, setPick] = useState(1);
  const ref = useOnce<HTMLDivElement>(0.25);
  const top = PREVIEW_CITIES[0].fans;
  const sel = PREVIEW_CITIES[pick];
  return (
    <section id="plus" className="solid" aria-labelledby="plus-h">
      <div className="g">
        <div>
          <h2 id="plus-h">RAAYDR+</h2>
          <p>
            The first {FOUNDING_COHORTS.artists} artists get it free, forever. Everyone after pays £{PRICING.plus.toFixed(2)} a
            month. See your fans by city, with attention share and what each one is worth. Then message the ones that
            matter: your top supporters, the people who found you last month, everyone in one town before you decide
            whether to book it.
          </p>
          <p className="soon">
            <i aria-hidden="true" />
            <span>
              <b>Coming soon: live studio drop-ins.</b> We’re building a way for your most loyal fans to sit in on sessions
              as they happen.
            </span>
          </p>
        </div>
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
      </div>
    </section>
  );
}
