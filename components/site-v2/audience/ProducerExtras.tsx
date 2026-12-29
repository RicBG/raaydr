"use client";

/* eslint-disable @next/next/no-img-element -- the published covers are webp, sized by this page's CSS, as on the rest of the page */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { formatGbp as gbp, sliderToFans } from "@/lib/calculator";
import { ATTENTION_DEFAULT, FOUNDING_COHORTS, MODELLED_SHARE_NOTE, PRICING } from "@/lib/raaydrRates";
import { cutFigures } from "@/lib/siteHomeFigures";
import { SPLIT_EXAMPLE } from "@/lib/siteAudienceFigures";
import { calm, useOnce } from "./motion";
import PlusBlock from "../shared/PlusBlock";
import { glideProgress } from "@/lib/glide";

/*
 * WHAT /producers-songwriters HAD ON LIVE AND THE FIRST SITE V2 PORT LEFT OUT (row 9237, Ric 12:24, 26 December: "the new
 * audience pages must carry the same level of content as live ... reuse or remix as much as we can, and find nice
 * interactive ways to get it all in"). The words are the live page's own (`app/producers-songwriters/page.tsx` and
 * `components/sections/SplitCalculator.tsx` on origin/main), apart from the labels on the controls and one hyphen taken
 * out of "per-song" because the copy rule has no dashes. Every figure is read from `lib/raaydrRates.ts` or
 * `lib/calculator.ts`; nothing here is typed as a rate.
 *
 * THREE PIECES, and the same file serves /producers and /songwriters:
 *  - `CutCard`: the "Your cut" calculator, with live's Producer / Songwriter toggle, "people who have this song on
 *    repeat" slider and split slider. The maths is live's, so the figure on this page and the figure on the old one agree.
 *  - `OwedNotice`: "We tell you when you're owed something", as a notification that slides in with a real cover and a real
 *    title from the published tracks. It says what the notice says and promises no amount.
 *  - `CataloguePlus`: RAAYDR+ for this role, the preview card of the same pattern as the artists' one: your catalogue,
 *    with your split on each track.
 *
 * MOTION RULE, the same as the other pages: the server renders the finished state, and script only adds the movement.
 * Reduced motion never arms anything (`calm()` and the media query at the end of the CSS), so every notification, row
 * and figure reads in place.
 */

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

type Role = "Producer" | "Songwriter";

/* ------------------------------------------------------------------------------------------------------------- */
/* Your cut                                                                                                       */
/* ------------------------------------------------------------------------------------------------------------- */

/** The figure eases to its new value. Reduced motion, or no animation frames, jumps there. */
function useTweened(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    /* reduced motion takes the same route with no duration, so the figure lands on the next frame and never glides */
    const ms = calm() ? 0 : 400;
    const a = from.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = glideProgress(t, t0, ms);
      const x = a + (target - a) * (1 - Math.pow(1 - k, 3));
      from.current = x;
      setShown(x);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

const count = (v: number) => new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(v);

/** The split starts at the page's own worked example, so the copy beside the card and the card agree on it. */
const START_SPLIT = SPLIT_EXAMPLE.sharePct;
/** Half way along the log slider, which is a thousand people. */
const START_POS = 0.5;

export function CutCard({ role: startRole }: { role: Role }) {
  const id = useId();
  const [role, setRole] = useState<Role>(startRole);
  const [pos, setPos] = useState(START_POS);
  const [split, setSplit] = useState<number>(START_SPLIT);

  const fans = sliderToFans(pos);
  const v = useMemo(() => {
    const c = cutFigures(fans, split);
    return { songM: c.song, shareM: c.monthly, shareY: c.yearly };
  }, [fans, split]);

  const songM = useTweened(v.songM);
  const shareM = useTweened(v.shareM);
  const shareY = useTweened(v.shareY);

  return (
    <div className="sp rc cut">
      <p className="ct">Try your own numbers</p>

      <div className="rcur" role="radiogroup" aria-label="Your role">
        {(["Producer", "Songwriter"] as const).map((r) => (
          <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => setRole(r)}>
            {r}
          </button>
        ))}
      </div>

      <div className="rh">
        <label htmlFor={`${id}-fans`}>People who have this song on repeat</label>
        <output htmlFor={`${id}-fans`}>{count(fans)}</output>
      </div>
      <input
        id={`${id}-fans`}
        type="range"
        min={0}
        max={1}
        step={0.001}
        value={pos}
        aria-valuetext={`${count(fans)} people`}
        style={style({ "--fill": `${pos * 100}%` })}
        onChange={(e) => setPos(Number(e.target.value))}
      />
      <p className="rt">
        This assumes each of those people gives the song {ATTENTION_DEFAULT}% of their listening, the Committed setting on
        the artist calculator. {MODELLED_SHARE_NOTE.attention}
      </p>

      <div className="rh">
        <label htmlFor={`${id}-split`}>Your split on this song</label>
        <output htmlFor={`${id}-split`}>{split}%</output>
      </div>
      <input
        id={`${id}-split`}
        type="range"
        min={0}
        max={100}
        step={1}
        value={split}
        aria-valuetext={`${split} percent`}
        style={style({ "--fill": `${split}%` })}
        onChange={(e) => setSplit(Number(e.target.value))}
      />

      <div className="rtot" aria-live="polite">
        <span>
          {role} earnings <i>on this one song</i>
        </span>
        <b data-testid="cut-monthly" data-v={gbp(v.shareM)}>
          {gbp(shareM)}
          <small>/month</small>
        </b>
        <em data-testid="cut-yearly" data-v={`${gbp(v.shareY)} a year`}>
          {gbp(shareY)} a year
        </em>
      </div>
      <p className="rt" data-testid="cut-basis">
        Based on this song earning roughly {gbp(songM)}/month on RAAYDR, at your {split}% split.
      </p>
      <p className="note">
        Illustrative estimate, not a guarantee. This figure is for one song. If you’re credited on more than one song,
        run this once per song rather than treating it as a single blended platform income. The split percentage is
        whatever you’ve agreed with the artist for this song. RAAYDR doesn’t set or enforce it.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------- */
/* We tell you when you're owed something                                                                         */
/* ------------------------------------------------------------------------------------------------------------- */

type Track = { file: string; title: string; artist: string };

/**
 * Tracks from the published set in `public/covers/covers.json`, copied from it as they are written there (title, artist
 * and file). The test reads the manifest and the folder and fails if any line here is not in both.
 */
export const OWED_TRACKS: readonly Track[] = [
  { file: "misti-flowers-papa-said.webp", title: "Papa Said", artist: "Misti Flowers" },
  { file: "stephen-douglas-wolfe-believe-me.webp", title: "Believe Me", artist: "Stephen Douglas Wolfe" },
  { file: "cherri-v-grateful.webp", title: "GRATEFUL", artist: "Cherri V" },
  { file: "flixton-break-the-chains.webp", title: "Break The Chains", artist: "Flixton" },
  { file: "fantai-flora.webp", title: "Flora", artist: "Fantai" },
  { file: "tomboxe-dancing.webp", title: "Dancing", artist: "Tomboxe" },
] as const;

/** How many notices stack on the card at once. */
const OWED_VISIBLE = 3;

export function OwedNotice() {
  const [shown, setShown] = useState(3);
  const [fresh, setFresh] = useState(false);
  const ref = useOnce<HTMLDivElement>(0.35);
  const list = Array.from({ length: Math.min(shown, OWED_VISIBLE) }, (_, i) => {
    const n = shown - 1 - i;
    /* the newest of the three the page opens with is the first track, and each press moves on to the next one */
    return { n, track: OWED_TRACKS[(n + OWED_TRACKS.length - 2) % OWED_TRACKS.length] };
  });

  return (
    <section id="owed" className="solid lt" aria-labelledby="owed-h">
      <div className="g">
        <div>
          <h2 id="owed-h">We tell you when you’re owed something.</h2>
          <p>
            Get credited on a track, and the moment it starts earning, we let you know. No chasing the artist. No waiting
            on a statement six months late. Your money finds you.
          </p>
        </div>
        <div className="ow" ref={ref}>
          <div className="owh">
            <b>Notifications</b>
            <span>Example</span>
          </div>
          <ol aria-live="polite" aria-relevant="additions">
            {list.map(({ n, track }, i) => (
              <li key={n} className={`nt${i === 0 ? " top" : ""}${fresh && i === 0 ? " fresh" : ""}`} style={style({ "--i": i })}>
                <img loading="lazy" decoding="async" src={`/covers/${track.file}`} alt="" width={52} height={52} />
                <span className="nx">
                  <small>
                    <img loading="lazy" decoding="async" src="/site-v2/img/mark.svg" alt="" width={14} height={14} />
                    RAAYDR <em>{i === 0 ? "now" : "earlier"}</em>
                  </small>
                  <span className="nm">
                    You’ve been credited on <b>{track.title}</b>. It’s earning.
                  </span>
                  <span className="na">{track.artist}</span>
                </span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="owb"
            onClick={() => {
              setFresh(true);
              setShown((s) => s + 1);
            }}
          >
            Show me another
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------- */
/* RAAYDR+                                                                                                        */
/* ------------------------------------------------------------------------------------------------------------- */

/**
 * EXAMPLE attention on credited songs, said to be examples on the card itself. They are not anyone's real credits and
 * no money figure is shown beside them. Splits are FREE to see for every producer and songwriter, so the card shows
 * what RAAYDR+ adds instead: how much of the listening each credited song holds (row 9715, Ric: "Yes to all",
 * 29 December 2026). The tracks are the published set, as above.
 */
export const CATALOGUE: readonly (Track & { pct: number })[] = [
  { ...OWED_TRACKS[1], pct: 34 },
  { ...OWED_TRACKS[0], pct: 27 },
  { ...OWED_TRACKS[2], pct: 18 },
  { ...OWED_TRACKS[3], pct: 12 },
  { ...OWED_TRACKS[4], pct: 9 },
] as const;

export function CataloguePlus({ role, dotsRef }: { role: Role; dotsRef?: RefObject<HTMLCanvasElement | null> }) {
  const [pick, setPick] = useState(0);
  const ref = useOnce<HTMLDivElement>(0.25);
  const top = Math.max(...CATALOGUE.map((c) => c.pct));
  const sel = CATALOGUE[pick];
  return (
    <PlusBlock
      dotsRef={dotsRef}
      kicker="For people with credits on released tracks"
      copy={
        <>
          <p>
            The first {FOUNDING_COHORTS.producersAndSongwriters} producers and songwriters get it free, forever. Everyone
            after pays £{PRICING.plus.toFixed(2)} a month. Your credits, your splits and what you’ve earned are always free
            to see. RAAYDR+ shows you how people listen to every song you’re credited on, across every artist you work
            with, so you know which work is really landing. Landing after launch.
          </p>
          <p>
            This role is for producers and songwriters with credits on released tracks. That is where the money comes
            from: your share of every track your name is on.
          </p>
        </>
      }
      soon="Coming soon: claim your credit. Helped make a track that’s already up under someone else’s upload? You’ll be able to flag it, agree the split with the artist, and start earning from it."
      preview={
        <div className="pv cat" ref={ref}>
          <div className="pvh">
            <b>Attention on your songs</b>
            <span>Preview, example numbers</span>
          </div>
          <ul>
            {CATALOGUE.map((c, i) => (
              <li key={c.file} style={style({ "--i": i })}>
                <button type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>
                  <img loading="lazy" decoding="async" className="cv" src={`/covers/${c.file}`} alt="" width={48} height={48} />
                  <span className="cn">
                    {c.title}
                    <small>{c.artist}</small>
                  </span>
                  <span className="cf">{c.pct}%</span>
                  <span className="cb" aria-hidden="true">
                    <u style={style({ "--w": `${(c.pct / top) * 100}%` })} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="pvm" aria-live="polite">
            <span>
              {sel.title} holds {sel.pct}% of the listening on the songs you’re credited on as the {role.toLowerCase()}
            </span>
            <em>With RAAYDR+</em>
          </div>
        </div>
      }
    />
  );
}
