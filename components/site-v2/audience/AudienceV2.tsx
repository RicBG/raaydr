"use client";

/* eslint-disable @next/next/no-img-element -- the prototype's own art, sized by its CSS; next/image would re-encode signed off webp */

import { Fragment, useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import ApplyLink from "@/components/ApplyLink";
import WaitlistForm from "@/components/WaitlistForm";
import SiteNav, { type NavCta } from "../SiteNav";
import { pillsUnderNav } from "../pillsUnderNav";
import { ARTIST_HERO, AUDIENCE_FAQ_KEY, type Audience } from "./audienceData";
import { faqData } from "@/lib/faqData";
import { createDayOneDots } from "./dayOneDots";
import AudienceEnd from "./AudienceEnd";
import { InsideDrop } from "../inside/InsideSections";
import { usePauseOffscreen, useSteps } from "./motion";
import TapeRows from "../shared/TapeRows";
import AlphaFilm from "./AlphaFilm";
import Calculator from "../Calculator";
import ListenerReceipt from "./ListenerReceipt";
import { NoBuyLine, SeatGrid, TastemakerPoints } from "./TastemakerExtras";
import { ContentCreatorBeat, PledgeCards, PlusPreview, ReferralCard, StreamsProof } from "./ArtistExtras";
import { ArtistNoise, AttentionWave, JoinGradient } from "./ArtistBackdrop";
import { CataloguePlus, CutCard, OwedNotice } from "./ProducerExtras";
import { gbp } from "@/lib/siteAudienceFigures";
import "../site-v2.css";
import "./audience.css";

/*
 * ONE COMPONENT DRAWS ALL FIVE AUDIENCE PAGES (site v2, prototype v0.21, board row 8820).
 *
 * The prototype is one document that swaps its sections per audience (`setView`, `aud(...)`). Here each
 * audience is a real route (`/for-listeners`, `/artists`, `/tastemakers`, `/producers`, `/songwriters`)
 * and the same sections are components in the prototype's order: the colour hero with its moving piece,
 * the bone About section with the film card (no colour bleed behind it, row 9107), What changes, the calculator feature,
 * a marquee, the Day One / Sign up block, and the FAQ with the footer. The listener page adds "Your
 * taste has power here" and drops the calculator and the marquee (row 8737).
 *
 * NO LIGHT FIELD HERE ANY MORE. Until row 8838 these pages borrowed the home page's WebGL light engine, and the
 * only place it showed was a coloured glow behind the Join block. Ric took that out (19:45, 22 December): the
 * block is plain black with the moving dots only, on all five pages. So the page now runs its own small frame
 * loop for what follows scroll (the drifting words, the listener pass, the nav going light over the pale
 * sections, the marquee, the dots), in the same per frame callback and not in React state, so scrolling never
 * re-renders. The engine, its canvas and its WebGL context are gone from these routes.
 *
 * WHAT IS DELIBERATELY NOT THE PROTOTYPE:
 *  - The Join form is the site's own `WaitlistForm` (bot checks, consent, attribution, the artist
 *    application) for listeners and artists, and the platform application link for producers,
 *    songwriters and tastemakers, because those roles apply instead of joining a list (rows 6063, 8086).
 *    The prototype's form says it is not connected.
 *  - Songs use the real artwork in `public/covers` where the export has it; the three tracks it does not
 *    carry keep the prototype's art until Codey's export does.
 */

/** What the per frame callback is given: the scroll position, the clock and the window. */
type Frame = { sy: number; t: number; n: number; W: number; H: number; ph: boolean };

type Cover = { src: string; title: string; artist: string };

const COVERS = {
  timeSpace: { src: "/site-v2/img/cv_timespace.webp", title: "Time & Space", artist: "Flixton" },
  youAre: { src: "/covers/james-thompson-you-are-live.webp", title: "You Are (Live)", artist: "James Thompson" },
  smoke: { src: "/site-v2/img/cv_smoke.webp", title: "Smoke Sign", artist: "Grant Morriss" },
  redFlags: { src: "/covers/barde-pretty-red-flags.webp", title: "Pretty Red Flags", artist: "barDe" },
  sheTooBad: { src: "/covers/streetbwoy-she-too-bad.webp", title: "She too bad", artist: "Streetbwoy" },
  unavailable: { src: "/site-v2/img/cv_unavailable.webp", title: "Unavailable", artist: "August Twelfth" },
} satisfies Record<string, Cover>;

const PASS_PERKS: { label: string; band: number }[] = [
  { label: "Behind the scenes", band: 1 },
  { label: "Bonus tracks", band: 2 },
  { label: "Early drops", band: 2 },
  { label: "Money off merch", band: 3 },
  { label: "Money off tickets", band: 3 },
  { label: "Free months", band: 4 },
  { label: "Your Front Row place", band: 4 },
];

const PASS_BANDS = ["Picked up", "Tuned in", "Locked in", "Front Row"];

const POWER_SONGS = [COVERS.timeSpace, COVERS.youAre, COVERS.smoke];

const MARQUEE = [
  { text: "Get closer", bg: "#f5f2ec", fg: "#15151a", em: "#d2249f" },
  { text: "People are the algorithm", bg: "#7c4dff", fg: "#fff", em: "#15151a" },
] as const;

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

function Padlock() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        className="sh"
        d="M8 11V8a4 4 0 0 1 8 0v3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Song({ cover }: { cover: Cover }) {
  return (
    <>
      <img className="cv" src={cover.src} alt="" />
      <div>
        <b>{cover.title}</b>
        <span>{cover.artist}</span>
      </div>
    </>
  );
}

function HeroPiece({ audience }: { audience: Audience }) {
  switch (audience.key) {
    case "listeners":
      return (
        <div className="pa pl2">
          <div className="pass">
            <div className="hd">
              <img src={COVERS.unavailable.src} alt="" />
              <div>
                <span>Your time with</span>
                <b>{COVERS.unavailable.artist}</b>
              </div>
            </div>
            <div className="meter">
              <i className="fl" />
            </div>
            <div className="bnd">
              {PASS_BANDS.map((b) => (
                <span key={b}>{b}</span>
              ))}
            </div>
            <ul className="perks">
              {PASS_PERKS.map((p) => (
                <li key={p.label} data-b={p.band}>
                  <Padlock />
                  <span>{p.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="pnt">
            The more you play them, the more of them you get. Each artist chooses what their bands open. Front Row is
            live now; the other rewards land after launch.
          </p>
        </div>
      );
    case "artists":
      return (
        <div className="pa pa2">
          <p className="k">This month, from your fans</p>
          <b className="num" data-to={ARTIST_HERO.monthly}>
            {gbp(ARTIST_HERO.monthly)}
          </b>
          <div className="dots">
            {Array.from({ length: ARTIST_HERO.fans / 10 }, (_, i) => (
              <i key={i} className="on" />
            ))}
          </div>
          <p className="pnt">An example: {ARTIST_HERO.fans.toLocaleString("en-GB")} fans who play you regularly. Each dot is ten of them.</p>
        </div>
      );
    case "producers":
    case "songwriters": {
      const me = audience.key === "producers" ? "Producer" : "Songwriter";
      const other = me === "Producer" ? "Songwriter" : "Producer";
      const song = me === "Producer" ? COVERS.timeSpace : COVERS.youAre;
      return (
        <div className="pa ps">
          <div className="song">
            <Song cover={song} />
          </div>
          {["Artist", me, other].map((r, i) => (
            <div key={r} className={`row${r === me ? " me" : ""}`} style={style({ "--i": i })}>
              <span>{r === me ? `You, the ${r.toLowerCase()}` : r}</span>
              <i>
                <b />
              </i>
            </div>
          ))}
          <div className="paid">Paid this month</div>
        </div>
      );
    }
    case "tastemakers":
      return (
        <div className="pa pt">
          <div className="stack">
            {[COVERS.redFlags, COVERS.sheTooBad, COVERS.unavailable].map((c, i) => (
              <div key={c.title} className="sc" style={style({ "--i": i })}>
                <Song cover={c} />
              </div>
            ))}
            <div className="stamp">
              <MustHearIcon />
              <b>Must hear</b>
              <span>by you</span>
            </div>
          </div>
          <p className="pnt">Your pick. Your name on it. Paid when people listen.</p>
        </div>
      );
  }
}

/**
 * The Must hear icon, row 9591 item 6 (Ric, 28 December): the page drew the radar mark inside the stamp. It is the signed off drawing,
 * option P, "a note with sparkle" (15 November, board rows 6084 and 6101), with its path data copied unchanged from `MUST_HEAR_PATHS` in
 * raaydr-platform `apps/web/src/components/listening/RaaydrIcon.tsx`: 24 box, 1.8 stroke, round caps and joins, no fill, `currentColor`.
 */
function MustHearIcon() {
  return (
    <svg className="mh" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10.5" cy="16.5" r="2.8" />
      <path d="M13.3 16.5V4" />
      <path d="M13.3 4c.8 2.2 4 2.8 4 6" />
      <path d="M5 4.5v2.4M3.8 5.7h2.4" />
      <path d="M19.5 13.5v2.4M18.3 14.7h2.4" />
    </svg>
  );
}

/** The plain details list on /artists, with the same scroll lit rows and numbers as the tape rows on the other four pages (row 9591 item 7). */
function PlainSteps({ heading, items }: { heading: string; items: readonly (readonly [string, string])[] }) {
  const ref = useSteps<HTMLDListElement>();
  return (
    <section id="fx" className="solid" aria-label="Details">
      <h2>{heading}</h2>
      <dl ref={ref} className="sl">
        {items.map(([term, detail], i) => (
          <div key={term} style={style({ "--i": i })}>
            <dt>
              <i aria-hidden="true">// {String(i + 1).padStart(2, "0")}</i>
              <span>{term}</span>
            </dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Marquee() {
  return (
    <section id="mq3" className="solid mqb" aria-hidden="true">
      {MARQUEE.map((r) => (
        <div key={r.text} style={style({ "--bg": r.bg, "--fg": r.fg, "--em": r.em })}>
          <span>
            {Array.from({ length: 9 }, (_, i) => (
              <Fragment key={i}>
                {r.text}
                <em>//</em>
              </Fragment>
            ))}
          </span>
        </div>
      ))}
    </section>
  );
}

export default function AudienceV2({ audience }: { audience: Audience }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLCanvasElement>(null);
  const plusDotsRef = useRef<HTMLCanvasElement>(null);
  usePauseOffscreen(rootRef);
  const { colour } = audience;

  /* The artist number starts at nothing and counts up. It is server rendered at its final value, so a
     page without script still says the right figure, and is reset before the first paint. */
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const num = root.querySelector<HTMLElement>("#ph .num");
    if (num) num.textContent = "£0";
    root.querySelectorAll<HTMLElement>("#ph .dots i").forEach((d) => d.classList.remove("on"));
    root.querySelectorAll<HTMLElement>("#ex .r b[data-v]").forEach((b) => {
      const m = (b.dataset.v ?? "").match(/^(£?)([\d,]+)(%?)$/);
      if (m && b.dataset.count) b.textContent = `${m[1]}0${m[3]}`;
    });
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = (sel: string) => root.querySelector<HTMLElement>(sel);
    const all = (sel: string) => [...root.querySelectorAll<HTMLElement>(sel)];
    const sectionIds = ["ph", "pw", "money", "fx", "owed", "maths", "tp", "nobuy", "beat", "ex", "seats", "pledges", "proof", "plus", "mq3", "join", "power", "end"];
    const sections = Object.fromEntries(sectionIds.map((id) => [id, q(`#${id}`)])) as Record<
      string,
      HTMLElement | null
    >;

    let H = innerHeight;
    root.style.setProperty("--H", `${H}px`);

    /* where a section sits in the document right now */
    const where = (id: string, sy: number) => {
      const e = sections[id];
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { t: r.top + sy, h: r.height };
    };

    /* ---- the artist number and its dots count up once ---- */
    const num = q("#ph .num");
    const dots = all("#ph .dots i");
    let countTimer = 0;
    let countFrame = 0;
    if (num && !calm) {
      const to = Number(num.dataset.to);
      countTimer = window.setTimeout(() => {
        const t0 = performance.now();
        const step = (t: number) => {
          const k = Math.min(1, (t - t0) / 2400);
          const e = 1 - Math.pow(1 - k, 3);
          num.textContent = gbp(Math.round(to * e));
          const on = Math.round(dots.length * e);
          dots.forEach((d, i) => d.classList.toggle("on", i < on));
          if (k < 1) countFrame = requestAnimationFrame(step);
        };
        countFrame = requestAnimationFrame(step);
      }, 500);
    }

    /* ---- the calculator figures count up once, as the card comes into view ---- */
    let exObserver: IntersectionObserver | null = null;
    const card = q("#ex .sp");
    if (card && !calm) {
      const bs = all("#ex .r b[data-v]");
      exObserver = new IntersectionObserver(
        (entries) => {
          if (!entries.some((en) => en.isIntersecting)) return;
          exObserver?.disconnect();
          bs.forEach((b, k) => {
            const m = (b.dataset.v ?? "").match(/^(£?)([\d,]+)(%?)$/);
            if (!m || !b.dataset.count) return;
            const to = Number(m[2].replace(/,/g, ""));
            const t0 = performance.now() + k * 180;
            const step = (t: number) => {
              const qq = Math.max(0, Math.min(1, (t - t0) / 1400));
              const e = 1 - Math.pow(1 - qq, 3);
              b.textContent = `${m[1]}${Math.round(to * e).toLocaleString("en-GB")}${m[3]}`;
              if (qq < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
        },
        { threshold: 0.35 },
      );
      exObserver.observe(card);
    }

    /* the film plays only while it is on screen: `AlphaFilm` owns that now (row 9074) */

    /* ---- the Day One dots ---- */
    const dayOne = dotsRef.current ? createDayOneDots(dotsRef.current) : null;
    dayOne?.size();
    /* ROW 9250 point 7: the black dot field belongs to RAAYDR+ wherever it shows (/artists, /producers, /songwriters), so it has its own canvas */
    const plusDots = plusDotsRef.current ? createDayOneDots(plusDotsRef.current) : null;
    plusDots?.size();

    const passEls = {
      fill: q("#ph .pl2 .fl"),
      bands: all("#ph .pl2 .bnd span"),
      perks: all("#ph .pl2 .perks li"),
    };
    const words = all("#ph .mq");
    const mqStrips = sections.mq3 ? [...sections.mq3.children].map((d) => d.firstElementChild as HTMLElement | null) : [];

    const pillUnderNav = pillsUnderNav(root);
    const scene = (f: Frame) => {
      const { sy, t, n, W } = f;
      H = f.H;
      const top = sy + 42;

      /* the nav goes light over the pale sections and gets a bar over the dark ones */
      let lite = false;
      for (const id of ["ph", "ex", "pw", "money", "beat", "proof", "maths", "nobuy", "owed"]) {
        const w = where(id, sy);
        if (w && top > w.t && top < w.t + w.h) lite = true;
      }
      let bar = false;
      for (const id of ["fx", "ex", "end"]) {
        const w = where(id, sy);
        if (w && sy + 10 > w.t && top < w.t + w.h) bar = true;
      }
      /* and over any section, while one of the page's own pills is passing under the nav (row 9127) */
      if (!bar && pillUnderNav()) bar = true;
      /* and as soon as the page has scrolled at all (row 9232): copy and headings used to run visibly behind the logo and the links.
         Live gives its header a canvas tint, a blur and a hairline the moment you scroll, so a bare nav over text was never the look.
         The bar takes the pale tint where `lite` is on, so over the pale hero it reads as a frosted strip, not a dark band. */
      if (!bar && sy > 24) bar = true;
      root.classList.toggle("lite", lite);
      root.classList.toggle("bar", bar);

      /* the hero: the giant words drift, the listener pass fills */
      const hero = where("ph", sy);
      if (hero && sy < hero.t + hero.h + H) {
        if (passEls.fill) {
          const k = calm ? 1 : Math.min(1, ((n % 10000) / 10000) / 0.78);
          const b = Math.floor(k * 4 + 0.001);
          passEls.fill.style.width = `${k * 100}%`;
          passEls.bands.forEach((e, i) => e.classList.toggle("on", i < b || (k >= 1 && i < 4)));
          passEls.perks.forEach((e) => e.classList.toggle("on", Number(e.dataset.b) <= b));
        }
        if (words[1]) {
          const x = (calm ? 0 : n * 0.045) + sy * 0.6;
          const w = words[0].scrollWidth / 4;
          words[0].style.transform = `translateX(${-(x % w)}px)`;
          words[1].style.transform = `translateX(${-w + (x % w)}px)`;
        }
      }

      /* the marquee strips slide against each other */
      const mq = where("mq3", sy);
      if (mq && sy > mq.t - H && sy < mq.t + mq.h) {
        const x = (sy - mq.t) * 0.5;
        if (mqStrips[0]) mqStrips[0].style.transform = `translateX(${-W * 0.4 - x}px)`;
        if (mqStrips[1]) mqStrips[1].style.transform = `translateX(${-W * 1.1 + x}px)`;
      }

      /* Join: plain black with the moving dots and nothing behind them (Ric, row 8838). The coloured light
         field that used to come up behind the dots is gone from this block on all five pages. */
      const join = where("join", sy);
      if (join && sy > join.t - H && sy < join.t + join.h) dayOne?.draw(calm ? 3 : t);
      const plus = where("plus", sy);
      if (plus && sy > plus.t - H && sy < plus.t + plus.h) plusDots?.draw(calm ? 3 : t);
    };

    /* The frame loop. The page used to borrow the home page's light engine for this, which also drew the
       light field behind Join; with that gone it needs only the scroll position and the clock. */
    const T0 = performance.now();
    let raf = 0;
    const loop = (n: number) => {
      scene({ sy: scrollY, t: (n - T0) / 1000, n, W: innerWidth, H: innerHeight, ph: innerWidth <= 760 });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onResize = () => {
      H = innerHeight;
      root.style.setProperty("--H", `${H}px`);
      dayOne?.size();
      plusDots?.size();
    };
    addEventListener("resize", onResize);
    void document.fonts.ready.then(onResize);

    return () => {
      removeEventListener("resize", onResize);
      clearTimeout(countTimer);
      cancelAnimationFrame(countFrame);
      exObserver?.disconnect();
      cancelAnimationFrame(raf);
      dayOne?.destroy();
      plusDots?.destroy();
    };
  }, []);

  const joinAction = audience.joinAction;
  /* ROW 9190. The page's call to action, in the page's own words: "Apply now" where the audience applies, "Sign up now"
     where it joins. Where it applies by the platform's form (producers, songwriters, tastemakers) the buttons go STRAIGHT
     there, carrying the visitor's own UTMs; where it joins by this site's form (listeners, artists) they go to the form
     placed high on the page, `#join-top`, rather than past it to the one at the bottom. */
  const cta = audience.join.button;
  const applyBase = joinAction.kind === "apply" ? joinAction.href : null;
  const navCta: NavCta = applyBase ? { label: cta, applyBase } : { label: cta, href: "#join-top" };
  const example = audience.example;
  const filmName = audience.film;

  return (
    <div className={`sv2 sv2a sv2u on${audience.key === "artists" ? " sv2art" : ""}`} ref={rootRef} style={style({ "--c": colour })}>
      <div id="gn" aria-hidden="true" />
      {audience.key === "artists" && <ArtistNoise />}
      <SiteNav cta={navCta} />
      <main>
        <section id="ph" className="solid lt" aria-label="Introduction" style={{ background: colour }}>
          <div className="mq" aria-hidden="true">
            {`${audience.word} `.repeat(4)}
          </div>
          <div className="mq" aria-hidden="true">
            {`${audience.word2} `.repeat(4)}
          </div>
          <HeroPiece audience={audience} />
          <div className="tx">
            <h1>{audience.h1}</h1>
            <p>{audience.intro}</p>
            {applyBase ? (
              <ApplyLink className="sbtn ink" base={applyBase}>
                {cta}
              </ApplyLink>
            ) : (
              <a className="sbtn ink" href="#join-top">
                {cta}
              </a>
            )}
          </div>
        </section>

        <section id="pw" className="solid lt" aria-label="What it is for you">
          <div className="tx">
            <i className="rl" />
            <h2>{audience.about.heading}</h2>
            <p>{audience.about.first}</p>
            <p>{audience.about.second}</p>
            {joinAction.kind === "waitlist" ? (
              /* THE SAME FORM AS THE ONE AT THE BOTTOM, high on the page (row 9190), with its own source so the
                 email tool can tell which of the two converts. The bottom one is untouched. */
              <div className="jf jt" id="join-top">
                <WaitlistForm
                  variant="closing"
                  defaultRole={joinAction.role}
                  source={`${joinAction.source}-top`}
                />
              </div>
            ) : (
              <ApplyLink className="sbtn ink" base={joinAction.href}>
                {cta}
              </ApplyLink>
            )}
          </div>
          <div className="vw">
            <AlphaFilm name={filmName} />
          </div>
        </section>

        {/* ROW 9235: the earnings calculator sits between the top form and the details, on the artist page only */}
        {audience.key === "artists" && <Calculator variant="artist" />}

        {/* ROW 9303 item 7: /artists keeps the plain details list Ric approved (as it was before row 9282); the other four pages draw tape rows */}
        {audience.key === "artists" ? (
          <PlainSteps heading={audience.fx.heading} items={audience.fx.items} />
        ) : (
          <TapeRows id="fx" heading={audience.fx.heading} items={audience.fx.items} />
        )}

        {/* ROW 9237: live's three numbered points and "No one can buy their way onto your list", tastemaker page only */}
        {audience.key === "tastemakers" && (
          <>
            <TastemakerPoints />
            <NoBuyLine />
          </>
        )}

        {/* ROW 9237: live's "Do the maths: where your £9.99 goes", on the listener page only */}
        {audience.key === "listeners" && <ListenerReceipt />}

        {/* ROW 9237: what live /artists carries that the first port left out, in this order: the type moment, the referral
            slider (the worked example's card), the four pledges, the streams proof, RAAYDR+ */}
        {audience.key === "artists" && <ContentCreatorBeat />}

        {/* ROW 9237: live's "We tell you when you're owed something", producer and songwriter pages only */}
        {(audience.key === "producers" || audience.key === "songwriters") && <OwedNotice />}

        {example && (
          <section id="ex" className="solid lt" aria-label="Worked example">
            {audience.key === "artists" && <AttentionWave />}
            <div className="g">
              <div>
                <h2>{example.heading}</h2>
                <p>{example.body}</p>
              </div>
              {audience.key === "artists" ? (
                <ReferralCard />
              ) : audience.key === "producers" || audience.key === "songwriters" ? (
                <CutCard role={audience.key === "producers" ? "Producer" : "Songwriter"} />
              ) : (
                <div className="sp">
                  {example.rows.map((r, i, rows) => (
                    <div key={r.label} className={`r${i === rows.length - 1 ? " tot" : ""}`}>
                      <span>{r.label}</span>
                      <b data-v={r.value} data-count={r.count ? "1" : undefined}>
                        {r.value}
                      </b>
                    </div>
                  ))}
                  <p className="note">{example.note}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {audience.key === "tastemakers" && <SeatGrid />}

        {audience.key === "artists" && (
          <>
            <PledgeCards />
            <StreamsProof />
            <PlusPreview dotsRef={plusDotsRef} />
          </>
        )}

        {(audience.key === "producers" || audience.key === "songwriters") && (
          <CataloguePlus role={audience.key === "producers" ? "Producer" : "Songwriter"} dotsRef={plusDotsRef} />
        )}

        {audience.marquee && <Marquee />}

        {/* ROW 9652 item 5: Inside RAAYDR, the features mapped to this audience (`INSIDE_DROPS`). One line, so Ric can move it. */}
        <InsideDrop audience={audience.key} />

        <section id="join" aria-label="Subscribe">
          <div className="pin">
            {audience.key === "artists" ? <JoinGradient /> : <canvas id="dp" ref={dotsRef} aria-hidden="true" />}
            <div className="jbox">
              <h2 className={audience.join.heading.length > 16 ? "lg" : undefined}>{audience.join.heading}</h2>
              <p className="pr">{audience.join.body}</p>
            </div>
            {joinAction.kind === "waitlist" ? (
              <div className="jf">
                <WaitlistForm variant="closing" defaultRole={joinAction.role} source={joinAction.source} theme="dark" />
              </div>
            ) : (
              <div className="ja">
                <ApplyLink className="sbtn" base={joinAction.href}>
                  {cta}
                </ApplyLink>
                <p className="jn">{joinAction.note}</p>
              </div>
            )}
          </div>
        </section>

        {audience.power && (
          <section id="power" className="solid" aria-label="Your taste has power here">
            <div className="g">
              <div className="tx">
                <h2>Your taste has power here.</h2>
                <p>
                  Every play, like and share moves an artist up. You decide what rises, alongside the tastemakers who
                  put you on first and the people listening right next to you.
                </p>
                <p>You’re not funding this from the sidelines. You’re part of how RAAYDR decides what’s next.</p>
                <a className="sbtn" href="#join">
                  Sign up now
                </a>
              </div>
              <ol className="ch" aria-label="Songs moving up">
                {POWER_SONGS.map((s, i) => (
                  <li key={s.title} style={style({ "--i": i })}>
                    <img src={s.src} alt="" />
                    <div>
                      <b>{s.title}</b>
                      <span>{s.artist}</span>
                    </div>
                    <i>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M12 19V6M6 11l6-6 6 6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </i>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        <AudienceEnd faq={faqData[AUDIENCE_FAQ_KEY[audience.key]]} />
      </main>
    </div>
  );
}
