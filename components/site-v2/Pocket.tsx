"use client";

/* eslint-disable @next/next/no-img-element -- the prototype's own screens, laid out in container units; next/image would re-encode signed off webp */

import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLE_WAVE_BOUNDS, SAMPLE_WAVE_PATH } from "./pocketCurve";

/*
 * "RAAYDR IN YOUR POCKET." (`#appb`, prototype v0.21, board row 8838).
 *
 * Four phones that cycle every five seconds, the front one full size and its neighbours tipped behind it:
 * Discover, the player, Signal and Fan Wall, each with a tab and a caption. The tabs are real
 * `role="tab"` buttons; the cycling pauses for people who ask for reduced motion and starts again from
 * wherever a visitor last tapped.
 *
 * THE PHONE SLOTS ARE FILE SWAPS (Riz, row 8835). Signal and Fan Wall are plain screenshots:
 * `public/site-v2/img/sigscreen.webp` and `fanwall.webp`, 450 by 920, so a new screenshot is the same file
 * name over the old one. The Discover phone is drawn from the real parts of the screen (the banner, the
 * Upcoming tile, the Moods tile, the Radar strip), and its banner is its own file, `d_banner.webp`, so the
 * banner is swapped the same way. If a full Discover screenshot ever replaces the drawn screen, set
 * `DISCOVER_SCREENSHOT` and the drawn one steps aside.
 *
 * THE PLAYER PHONE USES LOOK A (row 8724) with a SAMPLE curve (`pocketCurve.ts`): the attention wave fills
 * in as a song plays, and "Replayed most" appears once it passes the peak. The curve is a drawing of the
 * shape, not a real track's measurement.
 *
 * WHAT MOVES: the cycling is React state; the per frame playhead on the player phone is written straight to
 * the DOM while the section is on screen (and not at all when it is not), so scrolling never re-renders.
 */

/** Set to a screenshot path (450 by 920) to show it in place of the drawn Discover screen. */
const DISCOVER_SCREENSHOT: string | null = null;

const TABS = [
  { tab: "Discover", caption: "Discover: the artist spotlight, then every way in to new music." },
  { tab: "The player", caption: "The attention wave: see the moments everyone runs back." },
  { tab: "Signal", caption: "Signal: short clips from the artists you follow." },
  { tab: "Fan Wall", caption: "Fan Wall: notes from fans, right on the artist’s page." },
] as const;

const CYCLE_MS = 5200;
const SOON = "The apps are coming soon. For now you can open RAAYDR in your browser.";

const repeat = (text: string) =>
  Array.from({ length: 6 }, (_, i) => (
    <span key={i}>
      <i>//</i>
      {text}
    </span>
  ));

function Discover({ slot }: { slot: string }) {
  return (
    <div className={`pp dz ${slot}`}>
      <div className="dzi">
        <div className="dh">
          <b>Discover</b>
          <i className="sr">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.4" />
              <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </i>
        </div>
        <img loading="lazy" decoding="async" className="bn" src="/site-v2/img/d_banner.webp" alt="" />
        <p className="wi">Ways in</p>
        <div className="w3">
          <div className="k3 ku">
            <img loading="lazy" decoding="async" src="/site-v2/img/d_up.webp" alt="" />
            <em>Upcoming</em>
            <b>
              Out Friday<small>3 days to go</small>
            </b>
          </div>
          <div className="k3 kt">
            <i className="g" />
            <div className="bds">
              <div className="bd b1">{repeat("Ears only")}</div>
              <div className="bd b2">{repeat("Tastemaker picks inside")}</div>
            </div>
            <b>
              Tastemaker Picks<small>View the picks</small>
            </b>
          </div>
          <div className="k3 km">
            <img loading="lazy" decoding="async" src="/site-v2/img/d_moods2.webp" alt="" />
            <b>Moods</b>
          </div>
        </div>
        <img loading="lazy" decoding="async" className="rr" src="/site-v2/img/d_radar2.webp" alt="" />
        <nav className="tbr" aria-hidden="true">
          <span className="on">Discover</span>
          <span>Search</span>
          <span>Library</span>
          <span>Signal</span>
          <span>Create</span>
        </nav>
      </div>
    </div>
  );
}

function Player({
  slot,
  rectRef,
  headRef,
  pillRef,
  timeRef,
}: {
  /** `s0` is the front phone, `s1` the one tipped to the right, `s3` to the left, `s2` the one hidden behind */
  slot: string;
  rectRef: React.RefObject<SVGRectElement | null>;
  headRef: React.RefObject<SVGLineElement | null>;
  pillRef: React.RefObject<HTMLElement | null>;
  timeRef: React.RefObject<HTMLElement | null>;
}) {
  const { x0, x1, top, bottom } = SAMPLE_WAVE_BOUNDS;
  const area = `${SAMPLE_WAVE_PATH} L${x1},${bottom} L${x0},${bottom} Z`;
  return (
    <div className={`pp pl ${slot}`}>
      <img loading="lazy" decoding="async" src="/site-v2/img/player3.webp" alt="" />
      <svg className="aw" viewBox="0 0 900 1841" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="awu" x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3a1632" />
            <stop offset="1" stopColor="#2a1238" />
          </linearGradient>
          <linearGradient id="awp" x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#e270ce" />
            <stop offset="1" stopColor="#8424a0" />
          </linearGradient>
          <clipPath id="awc">
            <rect ref={rectRef} id="awr" x="0" y="1200" width="300" height="300" />
          </clipPath>
          <filter id="awg" x="-5%" y="-40%" width="110%" height="180%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <path d={area} fill="url(#awu)" />
        <path d={SAMPLE_WAVE_PATH} fill="none" stroke="#5e3458" strokeWidth="2" />
        <line x1={x0} y1="1405" x2={x1} y2="1405" stroke="#4a3450" strokeWidth="2" />
        <g clipPath="url(#awc)">
          <path d={SAMPLE_WAVE_PATH} fill="none" stroke="#ff7ae6" strokeWidth="10" opacity=".45" filter="url(#awg)" />
          <path d={area} fill="url(#awp)" />
          <path d={SAMPLE_WAVE_PATH} fill="none" stroke="#ffb4f0" strokeWidth="2.5" />
        </g>
        <line ref={headRef} id="awh" x1="300" y1="1290" x2="300" y2="1407" stroke="#ffe6ff" strokeWidth="3" />
        <text
          x="450"
          y="1488"
          textAnchor="middle"
          fill="#6f6b78"
          fontFamily="SpaceM,monospace"
          fontSize="21"
          letterSpacing="1.5"
        >
          WHERE LISTENERS LOCK IN
        </text>
      </svg>
      <em className="rp" ref={pillRef}>
        Replayed most · 1:50
      </em>
      <b className="tm" ref={timeRef}>
        1:24
      </b>
    </div>
  );
}

export default function Pocket() {
  const rootRef = useRef<HTMLElement>(null);
  const rectRef = useRef<SVGRectElement>(null);
  const headRef = useRef<SVGLineElement>(null);
  const pillRef = useRef<HTMLElement>(null);
  const timeRef = useRef<HTMLElement>(null);
  const [now, setNow] = useState(0);
  const [note, setNote] = useState("");
  const [visible, setVisible] = useState(false);
  const stampRef = useRef(0);

  const go = useCallback((i: number) => {
    stampRef.current = performance.now();
    setNow(((i % 4) + 4) % 4);
  }, []);

  /* is the section on screen: the cycling and the playhead run only then */
  useEffect(() => {
    const e = rootRef.current;
    if (!e) return;
    const io = new IntersectionObserver((entries) => setVisible(entries.some((x) => x.isIntersecting)), {
      threshold: 0.05,
    });
    io.observe(e);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stampRef.current = performance.now();
    const { x0, x1 } = SAMPLE_WAVE_BOUNDS;
    let raf = 0;
    const frame = (n: number) => {
      /* the playhead crosses the song in 32 seconds, starting a little in and stopping short of the end */
      const pr = calm ? 0.82 : 0.08 + (((n / 1000) % 32) / 32) * 0.84;
      const x = x0 + pr * (x1 - x0);
      rectRef.current?.setAttribute("width", String(x));
      headRef.current?.setAttribute("x1", String(x));
      headRef.current?.setAttribute("x2", String(x));
      pillRef.current?.classList.toggle("on", pr > 0.79);
      const s = Math.round(pr * 145);
      if (timeRef.current) timeRef.current.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
      if (!calm && n - stampRef.current > CYCLE_MS) {
        stampRef.current = n;
        setNow((v) => (v + 1) % 4);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  /* position classes: the phone at the current tab is `s0`, the next `s1`, and so on round the four */
  const slot = (k: number) => `s${(k - now + 4) % 4}`;
  const screenshot = (k: number, src: string) => (
    <div className={`pp ${slot(k)}`}>
      <img loading="lazy" decoding="async" src={src} alt="" />
    </div>
  );

  return (
    <section id="appb" ref={rootRef} className="solid" data-k="Get the app" aria-label="Get the app">
      <div className="mesh" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div>
        <h2>RAAYDR in your pocket.</h2>
        <p>On iPhone, Android and the web. Your library, your Front Rows and your tapes go wherever you do.</p>
        <div className="bts">
          <button className="st" type="button" onClick={() => setNote(SOON)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d="M16.37 12.6c-.02-2.4 1.96-3.55 2.05-3.6-1.12-1.63-2.86-1.86-3.48-1.88-1.48-.15-2.9.87-3.65.87-.76 0-1.92-.85-3.15-.83-1.62.02-3.12.94-3.95 2.4-1.69 2.92-.43 7.24 1.21 9.61.8 1.16 1.76 2.46 3.01 2.41 1.21-.05 1.67-.78 3.13-.78 1.46 0 1.87.78 3.15.76 1.3-.02 2.12-1.18 2.91-2.35.92-1.34 1.3-2.65 1.31-2.72-.03-.01-2.52-.97-2.54-3.89zM13.97 5.55c.66-.81 1.11-1.92.99-3.04-.96.04-2.12.64-2.81 1.44-.61.71-1.16 1.85-1.01 2.94 1.07.08 2.16-.54 2.83-1.34z" />
            </svg>
            <span>
              <small>Download on the</small>App Store
            </span>
          </button>
          <button className="st" type="button" onClick={() => setNote(SOON)}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M4.2 2.4 13.6 12l-9.4 9.6c-.4-.2-.7-.7-.7-1.2V3.6c0-.5.3-1 .7-1.2z" fill="#3fc8d6" />
              <path d="M16.8 8.8 13.6 12 4.2 2.4c.3-.2.8-.2 1.2 0z" fill="#3bce7b" />
              <path d="M16.8 15.2 5.4 21.6c-.4.2-.9.2-1.2 0l9.4-9.6z" fill="#ff5c8a" />
              <path d="m16.8 8.8 3.6 2c.9.5.9 1.8 0 2.3l-3.6 2.1-3.2-3.2z" fill="#f3c15c" />
            </svg>
            <span>
              <small>Get it on</small>Google Play
            </span>
          </button>
        </div>
        <div className="bts" style={{ marginTop: 12 }}>
          <a className="sbtn gl" href="https://app.raaydr.com">
            Open in your browser
          </a>
          <span className="cs">Desktop app coming soon</span>
        </div>
        <p className="note" id="soon" role="status">
          {note}
        </p>
      </div>
      <div className="st2">
        <div className="ph2" aria-hidden="true">
          {DISCOVER_SCREENSHOT ? screenshot(0, DISCOVER_SCREENSHOT) : <Discover slot={slot(0)} />}
          <Player slot={slot(1)} rectRef={rectRef} headRef={headRef} pillRef={pillRef} timeRef={timeRef} />
          {screenshot(2, "/site-v2/img/sigscreen.webp")}
          {screenshot(3, "/site-v2/img/fanwall.webp")}
        </div>
        <div className="tb" role="tablist" aria-label="Screens">
          {TABS.map((t, i) => (
            <button key={t.tab} type="button" role="tab" aria-selected={i === now} onClick={() => go(i)}>
              {t.tab}
            </button>
          ))}
        </div>
        <p className="cp" aria-live="polite">
          {TABS[now].caption}
        </p>
      </div>
    </section>
  );
}
