"use client";

/* eslint-disable @next/next/no-img-element -- the prototype's own art, sized by its CSS; next/image would re-encode signed off webp */

import { Fragment, useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import WaitlistForm from "@/components/WaitlistForm";
import { createEngine, type LightState, type SceneFrame } from "../engine";
import { io, mix, P } from "../math";
import SiteNav from "../SiteNav";
import { ARTIST_HERO, type Audience } from "./audienceData";
import { createDayOneDots } from "./dayOneDots";
import AudienceEnd from "./AudienceEnd";
import { gbp } from "@/lib/siteAudienceFigures";
import "../site-v2.css";
import "./audience.css";

/*
 * ONE COMPONENT DRAWS ALL FIVE AUDIENCE PAGES (site v2, prototype v0.21, board row 8820).
 *
 * The prototype is one document that swaps its sections per audience (`setView`, `aud(...)`). Here each
 * audience is a real route (`/for-listeners`, `/artists`, `/tastemakers`, `/producers`, `/songwriters`)
 * and the same sections are components in the prototype's order: the colour hero with its moving piece,
 * the off white About section with the film and the colour bleed, What changes, the calculator feature,
 * a marquee, the Day One / Sign up block, and the FAQ with the footer. The listener page adds "Your
 * taste has power here" and drops the calculator and the marquee (row 8737).
 *
 * THE SCENE IS THE HOME PAGE'S ENGINE, IMPORTED READ ONLY. It draws the one light field, and the only
 * section here that lets it show through is Join. Every other section is opaque, so `covered` skips the
 * draw until the Join block is a screen away. Everything that follows scroll (the drifting words, the
 * listener pass, the nav going light over the pale sections, the marquee, the dots) runs in the same
 * per frame callback, not in React state, so scrolling never re-renders.
 *
 * WHAT IS DELIBERATELY NOT THE PROTOTYPE:
 *  - The Join form is the site's own `WaitlistForm` (bot checks, consent, attribution, the artist
 *    application) for listeners and artists, and the platform application link for producers,
 *    songwriters and tastemakers, because those roles apply instead of joining a list (rows 6063, 8086).
 *    The prototype's form says it is not connected.
 *  - Songs use the real artwork in `public/covers` where the export has it; the three tracks it does not
 *    carry keep the prototype's art until Codey's export does.
 */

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
              <img src="/site-v2/img/mark.svg" alt="" />
              <b>Must hear</b>
              <span>by you</span>
            </div>
          </div>
          <p className="pnt">Your pick. Your name on it. Paid when people listen.</p>
        </div>
      );
  }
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
  const lightRef = useRef<HTMLCanvasElement>(null);
  const dotsRef = useRef<HTMLCanvasElement>(null);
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
    const canvas = lightRef.current;
    if (!root || !canvas) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = (sel: string) => root.querySelector<HTMLElement>(sel);
    const all = (sel: string) => [...root.querySelectorAll<HTMLElement>(sel)];
    const sectionIds = ["ph", "pw", "fx", "ex", "mq3", "join", "power", "end"];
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

    /* ---- the film plays only while it is on screen ---- */
    const videos = all("#pw video") as unknown as HTMLVideoElement[];
    const videoObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          const v = en.target as HTMLVideoElement;
          if (en.isIntersecting && !calm) v.play().catch(() => {});
          else v.pause();
        }),
      { threshold: 0.2 },
    );
    videos.forEach((v) => videoObserver.observe(v));

    /* ---- the Day One dots ---- */
    const dayOne = dotsRef.current ? createDayOneDots(dotsRef.current) : null;
    dayOne?.size();

    const passEls = {
      fill: q("#ph .pl2 .fl"),
      bands: all("#ph .pl2 .bnd span"),
      perks: all("#ph .pl2 .perks li"),
    };
    const words = all("#ph .mq");
    const mqStrips = sections.mq3 ? [...sections.mq3.children].map((d) => d.firstElementChild as HTMLElement | null) : [];

    const scene = (f: SceneFrame): LightState | null => {
      const { sy, t, n, W, ph } = f;
      H = f.H;
      const top = sy + 42;

      /* the nav goes light over the pale sections and gets a bar over the dark ones */
      let lite = false;
      for (const id of ["ph", "ex", "pw"]) {
        const w = where(id, sy);
        if (w && top > w.t && top < w.t + w.h) lite = true;
      }
      let bar = false;
      for (const id of ["fx", "ex", "end"]) {
        const w = where(id, sy);
        if (w && sy + 10 > w.t && top < w.t + w.h) bar = true;
      }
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

      /* Join: the light comes up behind the dots */
      const join = where("join", sy);
      if (join && sy > join.t - H && sy < join.t + join.h) {
        dayOne?.draw(calm ? 3 : t);
        const p = P(sy, join.t - H * 0.8, join.t + join.h - H);
        return {
          w: 0.98 * P(p, 0, 0.34),
          f: mix(0.5, ph ? 0.62 : 0.8, p),
          x: 0,
          y: (ph ? 0.28 : 0.3) - 0.5,
          e: mix(0.02, ph ? 0.17 : 0.235, io(P(p, 0.45, 1))),
          k: 0,
          c: [1, 1, 1],
          ax: ph ? 1.1 : 0.86,
        };
      }
      return null;
    };

    const nearJoin = (sy: number) => {
      const join = where("join", sy);
      return !!join && sy > join.t - H * 1.2 && sy < join.t + join.h + H * 0.2;
    };

    const engine = createEngine({
      canvas,
      host: { scene, covered: (f) => !nearJoin(f.sy) },
      still: false,
    });
    engine.light();
    engine.opened();

    const onResize = () => {
      H = innerHeight;
      root.style.setProperty("--H", `${H}px`);
      engine.resize();
      dayOne?.size();
    };
    addEventListener("resize", onResize);
    void document.fonts.ready.then(onResize);

    return () => {
      removeEventListener("resize", onResize);
      clearTimeout(countTimer);
      cancelAnimationFrame(countFrame);
      exObserver?.disconnect();
      videoObserver.disconnect();
      engine.destroy();
      dayOne?.destroy();
    };
  }, []);

  const joinAction = audience.joinAction;
  const example = audience.example;
  const filmName = audience.film;

  return (
    <div className="sv2 sv2a on" ref={rootRef} style={style({ "--c": colour })}>
      <canvas id="li" ref={lightRef} aria-hidden="true" />
      <div id="gn" aria-hidden="true" />
      <SiteNav />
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
            <a className="sbtn ink" href="#join">
              Sign up now
            </a>
          </div>
        </section>

        <section id="pw" className="solid lt" aria-label="What it is for you">
          <div className="bleed" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="tx">
            <i className="rl" />
            <h2>{audience.about.heading}</h2>
            <p>{audience.about.first}</p>
            <p>{audience.about.second}</p>
            <a className="sbtn ink" href="#join">
              Sign up now
            </a>
          </div>
          <div className="vw">
            <video
              muted
              loop
              playsInline
              preload="none"
              poster={`/site-v2/img/p_${filmName}.webp`}
              src={`/site-v2/film/${filmName}.mp4`}
              aria-hidden="true"
            />
          </div>
        </section>

        <section id="fx" className="solid" aria-label="Details">
          <h2>{audience.fx.heading}</h2>
          <dl>
            {audience.fx.items.map(([term, detail]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        {example && (
          <section id="ex" className="solid lt" aria-label="Worked example">
            <div className="g">
              <div>
                <h2>{example.heading}</h2>
                <p>{example.body}</p>
              </div>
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
            </div>
          </section>
        )}

        {audience.marquee && <Marquee />}

        <section id="join" aria-label="Subscribe">
          <div className="pin">
            <canvas id="dp" ref={dotsRef} aria-hidden="true" />
            <h2 className={audience.join.heading.length > 16 ? "lg" : undefined}>{audience.join.heading}</h2>
            <p className="pr">{audience.join.body}</p>
            {joinAction.kind === "waitlist" ? (
              <div className="jf">
                <WaitlistForm variant="closing" defaultRole={joinAction.role} source={joinAction.source} theme="dark" />
              </div>
            ) : (
              <div className="ja">
                <a className="sbtn" href={joinAction.href}>
                  {audience.join.button}
                </a>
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

        <AudienceEnd />
      </main>
    </div>
  );
}
