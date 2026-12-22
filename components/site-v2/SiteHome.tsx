"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PRICING } from "@/lib/raaydrRates";
import { createEngine, type LightState, type SceneFrame } from "./engine";
import { c01, io, mix, P } from "./math";
import SiteNav from "./SiteNav";
import "./site-v2.css";

/*
 * THE NEW HOME PAGE. Step 1 of the port from prototype v0.21: the stage (one WebGL light field and
 * its frame loop), the opening, the logo flight and the hero. Board rows 8789 and 8803.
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
    const hello = root.querySelector<HTMLElement>("#hello");
    const ft = root.querySelector<HTMLElement>("#hello .ft");
    const lgo = root.querySelector<HTMLElement>("#hello .lgo");
    const lgoWord = root.querySelector<HTMLElement>("#hello .lgo .w");
    const navLogo = root.querySelector<HTMLElement>(".lo");
    if (!hello || !ft || !lgo || !lgoWord || !navLogo) return;
    const lines = [...root.querySelectorAll<HTMLElement>("#hello [data-a]")].map((e) => ({
      e,
      k: (e.dataset.a ?? "").split(",").map(Number),
    }));

    const q = new URLSearchParams(location.search);
    const skip = q.has("skip") || q.has("still");
    let W = innerWidth;
    let H = innerHeight;
    let ph = W <= 760;
    let top = 0;
    let height = 1;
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

    const measure = () => {
      top = hello.getBoundingClientRect().top + scrollY;
      height = hello.offsetHeight;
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

    const show = (sy: number) => sy > top - H && sy < top + height;

    const scene = (f: SceneFrame): LightState | null => {
      const { sy, t } = f;
      let g: LightState | null = null;
      if (show(sy)) {
        const p = (sy - top) / (height - H);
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

    const engine = createEngine({ canvas, host: { scene }, still: q.has("still") });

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
      </main>
      {opening && <iframe id="op" src="/site-v2/opening.html" title="RAAYDR opening" />}
    </div>
  );
}
