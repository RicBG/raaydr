"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PRICING } from "@/lib/raaydrRates";
import { createEngine, type LightState, type SceneFrame } from "./engine";
import { c01, io, mix, P } from "./math";
import HowItWorks from "./HowItWorks";
import Marquee from "./Marquee";
import SiteNav from "./SiteNav";
import WhoItsFor from "./WhoItsFor";
import { whoRowShift } from "./whoPanels";
import WhoWeAre from "./WhoWeAre";
import "./site-v2.css";

/*
 * THE NEW HOME PAGE. Steps 1 to 3 of the port from prototype v0.21: the stage (one WebGL light
 * field and its frame loop), the opening, the logo flight and the hero (row 8803), then the Who we
 * are card, the marquee and How it works (row 8818), then Who it's for and the marquee after it
 * (rows 8824 and 8828).
 *
 * ONE CLIENT COMPONENT OWNS THE SCENE. Riz's ruling on row 8803: the scene is one React client
 * component on `/` and the frame loop lives in a ref-held engine (`engine.ts`), not in React state,
 * so a scroll never re-renders anything. Later sections are ordinary components rendered inside
 * `<main>`; each adds one branch to `scene()` below and nothing else.
 *
 * THE OPENING IS THE PROTOTYPE'S OWN FILE. `public/site-v2/opening.html` is byte for byte the
 * prototype's `opening.html`, embedded the way the prototype embeds it. It draws the bars and the
 * colour wash on its own canvas, asks us where the nav logo is (`rd:target`), tells us when the
 * colour blooms (`rd:bloom`) and when it is done (`rd:done`).
 *
 * THE LOGO FLIGHT. The hero carries a copy of the wordmark (`.lgo`) exactly where the opening left
 * it. As you scroll the first 42% of a screen it translates and scales onto the nav logo (`.lo`),
 * then hides, and `.lgofly` on the root hides the nav copy for the same stretch so there is only
 * ever one.
 */

/* The sections whose position the scene needs, in page order. Each is measured, never assumed. */
const SECTIONS = ["hello", "blurb", "mq1", "how3", "who", "mq2"] as const;
type SectionId = (typeof SECTIONS)[number];
type Sec = { e: HTMLElement; t: number; h: number };

const out = (x: number) => 1 - Math.pow(1 - x, 3);

const MARQUEE_ONE = [
  { text: "Press play", bg: "#f5f2ec", fg: "#15151a", em: "#7c4dff" },
  { text: "Pay the artist", bg: "#15151a", fg: "#f5f2ec", em: "#3fc8d6" },
] as const;

const MARQUEE_TWO = [
  { text: "Attention pays", bg: "#3fc8d6", fg: "#15151a", em: "#f5f2ec" },
  { text: "Your money follows your ears", bg: "#15151a", fg: "#f5f2ec", em: "#7c4dff" },
] as const;

const HELLO_FX = [
  { k: [0.17, 0.25, 0.38, 0.44], text: "We fixed streaming." },
  { k: [0.45, 0.53, 2, 3], text: "Now everyone wins." },
] as const;

type Box = { x: number; y: number; w: number };

export default function SiteHome() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [opening, setOpening] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const main = root.querySelector<HTMLElement>("main");
    const hello = root.querySelector<HTMLElement>("#hello");
    const ft = root.querySelector<HTMLElement>("#hello .ft");
    const lgo = root.querySelector<HTMLElement>("#hello .lgo");
    const lgoWord = root.querySelector<HTMLElement>("#hello .lgo .w");
    const navLogo = root.querySelector<HTMLElement>(".lo");
    if (!main || !hello || !ft || !lgo || !lgoWord || !navLogo) return;
    const how3Items = [...root.querySelectorAll<HTMLElement>("#how3 li")];
    /* the four Who it's for panels, each with its two giant rows, silhouette and card */
    const whoPanels = [...root.querySelectorAll<HTMLElement>("#who .pn")].map((e) => ({
      e,
      rows: [...e.querySelectorAll<HTMLElement>(".mq")],
      s: e.querySelector<HTMLElement>(".sl"),
      c: e.querySelector<HTMLElement>(".ct"),
    }));
    /* the width of one repeated word on each giant row, measured when the page is laid out rather than every frame */
    let whoUnits: number[][] = [];
    const lines = [...root.querySelectorAll<HTMLElement>("#hello [data-a]")].map((e) => ({
      e,
      k: (e.dataset.a ?? "").split(",").map(Number),
    }));

    const q = new URLSearchParams(location.search);
    const skip = q.has("skip") || q.has("still");
    let W = innerWidth;
    let H = innerHeight;
    let ph = W <= 760;
    const secs: Partial<Record<SectionId, Sec>> = {};
    let LG: Box | null = null;
    let NL: Box | null = null;
    let open = false;

    const frameEl = () => document.querySelector<HTMLIFrameElement>("#op");

    /* where the hero's wordmark sits, where the nav's does, and tell the opening where to land */
    const lgoPos = () => {
      lgo.style.transform = "";
      const ftTop = H - parseFloat(getComputedStyle(ft).bottom) - ft.offsetHeight;
      const nb = ph ? 72 : 84;
      lgo.style.top = Math.max(nb + 12, (nb + ftTop) / 2 - lgo.offsetHeight / 2) + "px";
      const r = lgo.getBoundingClientRect();
      const w = lgoWord.getBoundingClientRect();
      const k = navLogo.getBoundingClientRect();
      LG = { x: r.left, y: r.top, w: r.width };
      NL = { x: k.left, y: k.top, w: k.width };
      frameEl()?.contentWindow?.postMessage(
        { rd: "target", x: w.left, y: w.top + w.height / 2 - w.width * 0.024, w: w.width },
        location.origin,
      );
    };

    /* offsetTop ignores transforms, which the Who we are card carries while it rises */
    const measure = () => {
      const base = main.getBoundingClientRect().top + scrollY;
      for (const id of SECTIONS) {
        const e = root.querySelector<HTMLElement>("#" + id);
        if (e) secs[id] = { e, t: base + e.offsetTop, h: e.offsetHeight };
      }
      whoUnits = whoPanels.map((o) => o.rows.map((r) => (r.firstElementChild as HTMLElement | null)?.offsetWidth || W));
    };

    const layout = () => {
      W = innerWidth;
      H = innerHeight;
      ph = W <= 760;
      root.style.setProperty("--H", H + "px");
      lgoPos();
      measure();
      engine.resize();
    };

    const show = (id: SectionId, sy: number) => {
      const s = secs[id];
      return !!s && sy > s.t - H && sy < s.t + s.h;
    };

    const scene = (f: SceneFrame): LightState | null => {
      const { sy, t } = f;
      let g: LightState | null = null;
      const hs = secs.hello;
      if (hs && show("hello", sy)) {
        const p = (sy - hs.t) / (hs.h - H);
        const z = io(P(p, 0.02, 0.9));
        const R = f.ph ? 0.3 : 0.36;
        const ry = f.ph ? -0.16 : -0.08;
        if (f.lit) {
          ft.style.opacity = String(1 - P(p, 0.04, 0.2));
          ft.style.visibility = p > 0.22 ? "hidden" : "visible";
        }
        g = {
          w: 1.12 * (1 - P(p, 0.92, 1.12)),
          f: R * (1 + z * 3.4) + 0.012 * Math.sin(t * 0.9),
          x: 0,
          y: ry * (1 - z),
          e: mix(0, R * (1 + z * 3.4) * 0.38, P(p, 0.15, 0.8)),
          k: 0,
          c: [1, 0.5, 0.2],
          ax: 1,
        };
        for (const { e, k } of lines) {
          const a = P(p, k[0], k[1]) * (1 - P(p, k[2], k[3]));
          e.style.opacity = String(a);
          e.style.visibility = a < 0.01 ? "hidden" : "visible";
          e.style.translate = `0 ${(1 - P(p, k[0], k[1])) * 40 - P(p, k[2], k[3]) * 40}px`;
        }
      }
      /* the Who we are card: it rises over the last screen of the hero, scaling up and squaring its corners */
      const bl = secs.blurb;
      if (bl && show("blurb", sy)) {
        const r = c01((bl.t - sy) / H);
        const radius = 44 * Math.min(1, r * 3);
        bl.e.style.transform = `translateY(0) scale(${1 - 0.08 * out(r)})`;
        bl.e.style.borderRadius = `${radius}px ${radius}px 0 0`;
      }
      /* the marquee strips slide against each other, on both marquees */
      for (const id of ["mq1", "mq2"] as const) {
        const mq = secs[id];
        if (mq && show(id, sy)) {
          const x = (sy - mq.t) * 0.5;
          const [a, b] = [...mq.e.children].map((d) => d.firstElementChild as HTMLElement | null);
          if (a) a.style.transform = `translateX(${-W * 0.4 - x}px)`;
          if (b) b.style.transform = `translateX(${-W * 1.1 + x}px)`;
        }
      }
      /* How it works: each line fills in once it is past 72% of the way up the screen */
      if (show("how3", sy)) {
        for (const l of how3Items) l.classList.toggle("on", l.getBoundingClientRect().top < H * 0.72);
      }
      /*
       * Who it's for: four colour panels on one pinned screen. Each after the first opens as a circle
       * out of the one before; the silhouette rises, the two giant rows slide against each other and
       * the card fades in. `p` runs 0 to 3.55 across the section, so panel `i` is the whole screen
       * from about `i + 0.42` and is gone at `i + 1.5` unless it is the last.
       */
      const wh = secs.who;
      if (wh && show("who", sy)) {
        const p = P(sy, wh.t, wh.t + wh.h - H) * 3.55;
        whoPanels.forEach((o, i) => {
          const a = i ? P(p, i - 0.12, i + 0.42) : 1;
          const vis = a > 0 && (i === 3 || p < i + 1.5);
          o.e.style.visibility = vis ? "visible" : "hidden";
          if (!vis) return;
          o.e.style.clipPath = i ? (a >= 1 ? "none" : `circle(${io(a) * 125}vmax at 50% ${f.ph ? 58 : 62}%)`) : "none";
          const l = i ? P(p, i, i + 0.62) : P(sy, wh.t - H * 0.75, wh.t + H * 0.05);
          const gone = P(p, i + 0.86, i + 1.4);
          if (o.s) {
            o.s.style.transform = `translate(-50%,${(1 - out(l)) * 78 - gone * 5}%) scale(${1 + gone * 0.1 + Math.max(0, p - i) * 0.03})`;
          }
          const m = (p - i) * W * 0.36 + (f.calm ? 0 : t * W * 0.02) + (sy - wh.t) * 0.25;
          const [u0, u1] = whoUnits[i] ?? [W, W];
          const [r0, r1] = o.rows;
          if (r0) r0.style.transform = `translateX(${-whoRowShift(W * 0.08 + m, u0)}px)`;
          if (r1) r1.style.transform = `translateX(${-whoRowShift(W * 0.95 - m, u1)}px)`;
          if (o.c) o.c.style.opacity = String(P(l, 0.55, 0.95));
        });
      }
      /* the nav turns to ink over the light Who it's for panels, and gets its bar over the dark sections that need one */
      root.classList.toggle("lite", !!wh && sy + 42 > wh.t && sy + 42 < wh.t + wh.h);
      root.classList.toggle(
        "bar",
        (["how3", "mq2"] as const).some((id) => {
          const s = secs[id];
          return !!s && sy + 10 > s.t && sy + 42 < s.t + s.h;
        }),
      );
      /* the logo flight: runs every frame, on the first 42% of a screen of scroll */
      if (LG && NL) {
        const qq = c01(sy / (H * 0.42));
        const qe = io(qq);
        lgo.style.transform = `translate(${(NL.x - LG.x) * qe}px,${(NL.y - LG.y) * qe}px) scale(${1 + (NL.w / LG.w - 1) * qe})`;
        lgo.style.visibility = qq >= 1 ? "hidden" : "";
        root.classList.toggle("lgofly", qq < 1);
      } else {
        root.classList.remove("lgofly");
      }
      return g;
    };

    /* a solid section filling the screen hides the light, so skip drawing it */
    const covered = (f: SceneFrame) =>
      (["mq1", "how3", "who", "mq2"] as const).some((id) => {
        const s = secs[id];
        return !!s && s.t <= f.sy && s.t + s.h >= f.sy + f.H;
      });

    const engine = createEngine({ canvas, host: { scene, covered }, still: q.has("still") });

    const light = () => {
      engine.light();
      root.classList.add("lit");
    };
    const go = () => {
      if (open) return;
      light();
      open = true;
      engine.opened();
      root.classList.add("on");
      setOpening(false);
      document.body.style.overflow = "";
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data === "rd:bloom") light();
      if (e.data === "rd:done") go();
    };
    addEventListener("message", onMessage);

    const prevRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    layout();
    let timer = 0;
    if (skip) {
      go();
    } else {
      scrollTo(0, 0);
      document.body.style.overflow = "hidden";
      timer = window.setTimeout(go, 9000);
    }

    let lw = innerWidth;
    const onResize = () => {
      if (innerWidth === lw && ph) return;
      lw = innerWidth;
      layout();
    };
    addEventListener("resize", onResize);
    const onFrameLoad = () => lgoPos();
    frameEl()?.addEventListener("load", onFrameLoad);
    void document.fonts.ready.then(layout);
    addEventListener("load", measure);

    return () => {
      clearTimeout(timer);
      removeEventListener("message", onMessage);
      removeEventListener("resize", onResize);
      removeEventListener("load", measure);
      frameEl()?.removeEventListener("load", onFrameLoad);
      document.body.style.overflow = "";
      history.scrollRestoration = prevRestoration;
      engine.destroy();
    };
  }, []);

  return (
    <div className="sv2" ref={rootRef}>
      <noscript>
        <style>{`.sv2 #hello .in,.sv2 #nav{opacity:1}`}</style>
      </noscript>
      <canvas id="li" ref={canvasRef} aria-hidden="true" />
      <div id="gn" aria-hidden="true" />
      <SiteNav />
      <main>
        <section id="hello" data-k="RAAYDR" aria-label="RAAYDR">
          <div className="pin">
            <div className="ft in">
              <h1>Attention pays.</h1>
              <p>
                Music streaming where your subscription goes to the artists you play. The more you listen, the
                closer you get.
              </p>
              <div className="bts">
                <Link className="sbtn bone" href="/#join" data-to="join">
                  Sign up now
                </Link>
                <Link className="sbtn gl" href="/#appb" data-to="appb">
                  Get the app
                </Link>
              </div>
              <small>From £{PRICING.dayOne.toFixed(2)} a month. Cancel whenever you like.</small>
            </div>
            <div className="lgo" aria-label="RAAYDR">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="m" src="/site-v2/img/mark.svg" alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="w" src="/site-v2/img/word.svg" alt="RAAYDR" />
            </div>
            {HELLO_FX.map((l) => (
              <div className="ln" key={l.text} data-a={l.k.join(",")}>
                {l.text}
              </div>
            ))}
          </div>
        </section>
        <WhoWeAre />
        <Marquee id="mq1" rows={MARQUEE_ONE} />
        <HowItWorks />
        <WhoItsFor />
        <Marquee id="mq2" rows={MARQUEE_TWO} />
      </main>
      {opening && <iframe id="op" src="/site-v2/opening.html" title="RAAYDR opening" />}
    </div>
  );
}
