"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IDLE_AFTER_MS, createTally, mmss } from "@/lib/attentionTally";
import { shouldPlayHomeOpening } from "@/lib/boot";
import { PRICING } from "@/lib/raaydrRates";
import { platformSubscribeUrl } from "@/lib/siteConfig";
import AudienceEnd from "./audience/AudienceEnd";
import { faqData } from "@/lib/faqData";
import { createDayOneDots } from "./audience/dayOneDots";
import { usePauseOffscreen } from "./audience/motion";
import Calculator from "./Calculator";
import GetAppLink from "./GetAppLink";
import { createEngine, type LightState, type SceneFrame } from "./engine";
import { c01, io, mix, P } from "./math";
import HomeJoin from "./HomeJoin";
import HowItWorks from "./HowItWorks";
import JoinBand from "./JoinBand";
import Marquee from "./Marquee";
import { pillsUnderNav } from "./pillsUnderNav";
import PeopleAlgorithm from "./PeopleAlgorithm";
import Pocket from "./Pocket";
import Receipt from "./Receipt";
import SiteNav from "./SiteNav";
import WhoItsFor from "./WhoItsFor";
import { whoRowShift } from "./whoPanels";
import WhoWeAre from "./WhoWeAre";
import { LEGACY_HASH } from "./legacyHash";
import "./site-v2.css";
import "./audience/audience.css";
import "./home-lower.css";

/*
 * THE NEW HOME PAGE. Steps 1 to 4 of the port from prototype v0.21: the stage (one WebGL light
 * field and its frame loop), the opening, the logo flight and the hero (row 8803), then the Who we
 * are card, the marquee and How it works (row 8818), then Who it's for and the marquee after it
 * (rows 8824 and 8828), then the rest of the page (row 8838): the calculator, RAAYDR in your pocket,
 * the receipt, Day One, the Join now band, the questions and the footer, with the attention clock
 * and the "What artists earn" pill that point at them.
 *
 * THE HOME PAGE SHARES THE AUDIENCE PAGES' DAY ONE BLOCK AND FOOTER. The root carries `sv2a` as well
 * as `sv2` so `audience/audience.css` (the prototype's `#join` and `#end` rules) reaches them, and the
 * same `body:has(.sv2a)` rule that stands the site's older header and footer down on those pages does
 * it here too.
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
const SECTIONS = ["hello", "blurb", "mq1", "how3", "who", "mq2", "people", "money", "appb", "receipt", "join", "cta", "end"] as const;
type SectionId = (typeof SECTIONS)[number];
type Sec = { e: HTMLElement; t: number; h: number };

const out = (x: number) => 1 - Math.pow(1 - x, 3);

/* how far `p` runs across the Who it's for section on a desktop; the matching height is `#who` at 761px and up in site-v2.css */
const WHO_UNITS_DESKTOP = 3.9;

const MARQUEE_ONE = [
  { text: "Press play", bg: "#f5f2ec", fg: "#15151a", em: "#7c4dff" },
  { text: "Pay the artist", bg: "#15151a", fg: "#f5f2ec", em: "#3fc8d6" },
] as const;

const MARQUEE_TWO = [
  { text: "Attention pays", bg: "#3fc8d6", fg: "#15151a", em: "#f5f2ec" },
  { text: "Your money follows your ears", bg: "#15151a", fg: "#f5f2ec", em: "#7c4dff" },
] as const;

/* THREE beats, one line each (row 9911 item 1, Ric: "over three screens not 2"). The hero's scroll runs p 0 to 1, but the Who we are card starts to rise at p 0.5 and reaches the middle of the screen, where the lines sit, at about p 0.75 (measured at 390 by 844 and 1440 by 900), so all three beats have to be in before then: the last one is fully up from 0.58 and holds until the card covers it. The last line is never taken out (out at 2 to 3). The same at every width. */
const HELLO_FX = [
  { k: [0.14, 0.19, 0.28, 0.33], text: "Streaming is broken." },
  { k: [0.34, 0.39, 0.47, 0.52], text: "So we fixed it." },
  { k: [0.53, 0.58, 2, 3], text: "Now everyone wins." },
] as const;

/* a rectangle read off the page, and a mark or wordmark with the box it rests in on the hero (row 9514) */
type Rect4 = { l: number; t: number; w: number; h: number };
type FlyPart = { el: HTMLElement; from: Rect4 };
const rect4 = (e: Element): Rect4 => {
  const r = e.getBoundingClientRect();
  return { l: r.left, t: r.top, w: r.width, h: r.height };
};

export default function SiteHome() {
  const rootRef = useRef<HTMLDivElement>(null);
  usePauseOffscreen(rootRef);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /* the opening's iframe is in the served page, so it is loading while the page is, and is taken out once it is done (or skipped) */
  const [opening, setOpening] = useState(true);
  const resendRef = useRef<() => void>(() => {});
  const [tally] = useState(createTally);
  const cpRef = useRef<HTMLDivElement>(null);
  const ctRef = useRef<HTMLElement>(null);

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
    const lgoMark = root.querySelector<HTMLElement>("#hello .lgo .m");
    const navMark = root.querySelector<HTMLElement>(".lo .mk");
    const navWord = root.querySelector<HTMLElement>(".lo .wm img");
    if (!main || !hello || !ft || !lgo || !lgoWord || !navLogo || !lgoMark || !navMark || !navWord) return;
    /* a box exactly one SMALL viewport high (`svh`): the page height with a phone's toolbars showing, which does not change when they slide away (row 9500) */
    const svhProbe = document.createElement("div");
    svhProbe.setAttribute("aria-hidden", "true");
    svhProbe.style.cssText = "position:fixed;left:0;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
    root.appendChild(svhProbe);
    const how3Items = [...root.querySelectorAll<HTMLElement>("#how3 li")];
    const moneyDark = root.querySelector<HTMLElement>("#money .dk");
    const moneyWords = [...root.querySelectorAll<HTMLElement>("#money .bk div")];
    const rc = root.querySelector<HTMLElement>("#rc");
    const cp = cpRef.current;
    const ct = ctRef.current;
    const dp = root.querySelector<HTMLCanvasElement>("#dp");
    const dayOne = dp ? createDayOneDots(dp) : null;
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

    try {
      if (sessionStorage.getItem("rd-cp-x") === "1") cp?.classList.add("x");
    } catch {
      /* storage can be refused; the pill simply shows */
    }
    const q = new URLSearchParams(location.search);
    /* a link straight to a part of the page (`/#join`, `/#appb`, from another page) skips the opening, as it does in the prototype */
    const rawHash = location.hash.slice(1);
    const hash = LEGACY_HASH[rawHash] ?? rawHash;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* reduced motion skips the opening entirely and shows the hero (row 9322) */
    /* it plays on the first visit of a session only (row 9338); `?opening=1` replays it */
    let store: Storage | null = null;
    try {
      store = window.sessionStorage;
    } catch {
      store = null;
    }
    const skip =
      q.has("skip") ||
      q.has("still") ||
      !shouldPlayHomeOpening({ search: location.search, hash, reducedMotion: calm, storage: store });
    let W = innerWidth;
    let H = innerHeight;
    let ph = W <= 760;
    const secs: Partial<Record<SectionId, Sec>> = {};
    /* PHONE ONLY (row 9514): the hero's mark and wordmark each fly to the matching part of the nav logo, so the last frame IS the nav logo */
    let fly: { m: FlyPart; w: FlyPart; x: number; y: number } | null = null;
    let open = false;
    /* the attention clock: last time the visitor did anything, the frame before this one, the text on the chip, the part of the page nearest the middle of the screen */
    let lastActive = performance.now();
    let prevN = lastActive;
    let clockText = "";
    let nearReceipt = false;

    const frameEl = () => document.querySelector<HTMLIFrameElement>("#op");

    /* where the hero's wordmark sits, where the nav's does, and tell the opening where to land */
    const lgoPos = () => {
      lgo.style.transform = "";
      lgoMark.style.transform = "";
      lgoWord.style.transform = "";
      lgo.style.removeProperty("--lw");
      const ftTop = H - parseFloat(getComputedStyle(ft).bottom) - ft.offsetHeight;
      const nb = ph ? 72 : 84;
      /*
       * `.lgo` is a zero height box: it carries both `top` and the older `bottom` rule, so its height
       * is whatever is left between them, which is nothing, and the mark and wordmark are centred on
       * its top edge by `align-items:center`. So `top` here is the visible CENTRE LINE of the mark,
       * and its half height is the taller of the two images over two.
       */
      const gapMid = (nb + ftTop) / 2;
      let top = Math.max(nb + 12, gapMid);
      if (ph) {
        /*
         * PHONE ONLY (Ric, 26 December, row 9147, from two screenshots of his own iPhone, which replaces the
         * 36% rule of rows 9074 and 9084): at rest the mark and wordmark are centred directly above the
         * headline, wordmark about 60% of the screen wide, and the BOTTOM of the mark is 24px above the
         * headline's own top. ROWS 9500 AND 9514 BELOW MOVE IT: the size stays, the position is 32% of svh. The headline's box is measured, never a share of the viewport, so a browser
         * toolbar showing or hiding cannot move it. `offsetTop` ignores transforms, which the headline carries
         * while it fades in, and it is the same in every browser.
         *
         * The mark's height is read from its computed style and not from `offsetHeight`, which is 0 until the SVG
         * has loaded and would put the mark on the headline.
         * Where the screen is too short for that size between the nav and the headline, the mark scales down
         * (never below 55%) and only then moves.
         */
        const h1 = ft.querySelector<HTMLElement>("h1");
        const headTop = ft.offsetTop + (h1?.offsetTop ?? 0);
        const GAP = 24;
        const markEl = lgo.querySelector<HTMLElement>(".m");
        /* the mark's height is set by CSS (`#hello .lgo img:first-child`), so the COMPUTED height is right before the SVG has loaded, where `offsetHeight` is 0; the wordmark is `--lw` x about .175 tall */
        const heightAt = (w: number) => Math.max(parseFloat(markEl ? getComputedStyle(markEl).height : "") || 44, w * 0.18);
        let lw = Math.round(W * 0.6);
        const room = headTop - GAP - (nb + 8);
        if (heightAt(lw) > room) lw = Math.max(Math.round(lw * 0.55), Math.floor(room / 0.18));
        lgo.style.setProperty("--lw", lw + "px");
        const flush = Math.max(nb + 8 + heightAt(lw) / 2, headTop - GAP - heightAt(lw) / 2);
        /*
         * ROW 9500 (Ric, 28 December, 10:07, from a line he drew on a screenshot of his own iPhone, replacing row 9498): the lockup keeps
         * its size and sits HIGHER, its centre line 27% of the way down the visible page (ROW 9514, Ric 10:54: "nudge it down a touch, a little
         * closer to centre", so 32%), which lands it about halfway between the nav pill row and the headline. The share is of `svh` and not of `innerHeight`, so it holds when the toolbars slide away. It is
         * never lower than the old spot just above the headline, and never up inside the nav row.
         */
        const svh = svhProbe.offsetHeight || H;
        top = Math.min(flush, Math.max(nb + 8 + heightAt(lw) / 2, svh * 0.32));
      }
      lgo.style.top = top + "px";
      /* ROW 9576 item 5: the same per part flight on desktop, so the last frame is the nav logo at every width. A desktop keeps its own range and ease (42% of a screen, `io`), which are signed off */
      const lgoBox = lgo.getBoundingClientRect();
      fly = { m: { el: lgoMark, from: rect4(lgoMark) }, w: { el: lgoWord, from: rect4(lgoWord) }, x: lgoBox.left, y: lgoBox.top };
      sendTarget();
    };
    /*
     * WHERE THE OPENING LANDS IS READ OFF THE HERO'S OWN MARK, EVERY TIME IT MOVES (row 9464). The opening used to be told once or twice
     * (when the iframe loaded, when the first layout ran), and anything that moved the hero after that left it landing on an old box:
     * the font arriving late shifts the headline and so the mark by tens of pixels, the phone's toolbars change the height, and
     * `document.fonts.ready` resolves before a font has even started, so it did not wait for the one that mattered. Ric saw it land at
     * about 78% of the hero's mark with the words fading in under it, then snap. The box is now measured from the real DOM
     * (`getBoundingClientRect`, after the layout above has run) and posted whenever it differs from what was last sent, from
     * `lgoPos`, from a per-frame watch while the opening plays, and in answer to the opening's own `rd:ready`.
     */
    let sentTarget = "";
    const sendTarget = (force = false) => {
      const w = lgoWord.getBoundingClientRect();
      if (w.width <= 0) return;
      /* the mark's own square (the picture is drawn inside its box, centred), beside the wordmark, in units of the wordmark's width */
      const mr = lgo.querySelector<HTMLElement>(".m")?.getBoundingClientRect();
      const side = mr ? Math.min(mr.width, mr.height) : 0;
      const markLeft = mr ? mr.left + (mr.width - side) / 2 : 0;
      const msg = {
        rd: "target",
        x: w.left,
        y: w.top + w.height / 2,
        w: w.width,
        /* where the hero's own mark sits, so the opening ends with its mark on it, the same size (row 9404 item 1) */
        dx: side > 0 ? (w.left - markLeft) / w.width : 0,
        ms: side > 0 ? side / w.width : 0,
      };
      const key = [msg.x, msg.y, msg.w, msg.dx * 1000, msg.ms * 1000].map((n) => Math.round(n * 10)).join("|");
      if (!force && key === sentTarget) return;
      sentTarget = key;
      frameEl()?.contentWindow?.postMessage(msg, location.origin);
    };
    /* the iframe has just loaded, or said it is ready: whatever it was sent before may have gone to a page that was not listening yet */
    resendRef.current = () => {
      sentTarget = "";
      lgoPos();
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
      dayOne?.size();
    };

    /* where to scroll to for a `data-to` link or a `#hash`: the top of the part, except the receipt and Day One, which are tall and pinned and read best late in their travel */
    const jumpY = (to: string): number | null => {
      const s = secs[to as SectionId];
      if (!s) return null;
      const k = to === "receipt" ? 0.9 : to === "join" ? 0.8 : 0;
      return s.t + k * (s.h - H);
    };
    const scrollToPart = (to: string, instant: boolean) => {
      const y = jumpY(to);
      if (y === null) return false;
      scrollTo({ top: y, behavior: !instant && !calm && Math.abs(y - scrollY) < H * 2.5 ? "smooth" : "instant" });
      return true;
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest<HTMLElement>("a[data-to]");
      if (!a || !root.contains(a)) return;
      if (jumpY(a.dataset.to ?? "") === null) return;
      /* capture phase, and stopped here, so the router does not also run its own jump to the hash */
      e.preventDefault();
      e.stopPropagation();
      if (a.closest("#menu")) root.querySelector<HTMLElement>("#mx")?.click();
      scrollToPart(a.dataset.to ?? "", false);
    };
    root.addEventListener("click", onClick, true);
    const onActive = () => {
      lastActive = performance.now();
    };
    const ACTIVE = ["scroll", "keydown", "touchstart", "wheel", "pointermove", "pointerdown"] as const;
    for (const ev of ACTIVE) addEventListener(ev, onActive, { passive: true });

    const show = (id: SectionId, sy: number) => {
      const s = secs[id];
      return !!s && sy > s.t - H && sy < s.t + s.h;
    };

    const pillUnderNav = pillsUnderNav(root);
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
        /* the band is a zero height box on the seam now (row 9404 item 3), so "on screen" is a window round the seam, wide enough for the strips' half height either side */
        if (mq && sy > mq.t - H - 300 && sy < mq.t + 300) {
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
        /* ROW 9817 item 2 (desktop only, the phone is signed off): the last panel used to get 0.13 of a unit once it was open and the others about 0.3, so after Tastemakers the page carried straight on. 3.9 gives it the same beat as the others, with the section 4.96 screens high in the CSS to keep the scroll per unit the same */
        const p = P(sy, wh.t, wh.t + wh.h - H) * (f.ph ? 3.55 : WHO_UNITS_DESKTOP);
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
      /* the calculator: the section darkens as it comes up, and its two giant words slide against each other */
      const mo = secs.money;
      if (mo && show("money", sy)) {
        if (moneyDark) moneyDark.style.opacity = String(f.calm ? 1 : c01((H - (mo.t - sy)) / (H * 0.85)));
        moneyWords.forEach((d, i) => {
          d.style.transform = `translateX(${(i % 2 ? 1 : -1) * (sy - mo.t) * 0.16 - (i % 2 ? W * 0.3 : 0)}px)`;
        });
      }
      /* the receipt slides out of its slot over the first three quarters of its travel */
      const rs = secs.receipt;
      if (rs && rc && show("receipt", sy)) {
        const p = P(sy, rs.t, rs.t + rs.h - H);
        rc.style.transform = `translateY(${-(1 - io(P(p, 0.02, 0.72))) * 101}%)`;
      }
      /*
       * The attention clock. The part of the page across the middle of the screen is the one being
       * paid attention to, unless the visitor has not touched anything for 30 seconds or the tab is
       * hidden. The receipt, Day One and the footer are not parts of the page you can be said to read,
       * so they count for nothing (the prototype's rule).
       */
      const mid = sy + H * 0.5;
      let cur: string | null = null;
      for (const id of SECTIONS) {
        const s = secs[id];
        if (s && mid >= s.t && mid < s.t + s.h) {
          cur = id === "receipt" || id === "join" || id === "end" ? null : s.e.dataset.k || "RAAYDR";
        }
      }
      const dt = Math.max(0, Math.min(0.1, (f.n - prevN) / 1000));
      prevN = f.n;
      if (open && !document.hidden && f.n - lastActive <= IDLE_AFTER_MS && cur) tally.add(cur, dt);
      const text = mmss(tally.total());
      const rsNear = !!rs && sy > rs.t - H * 1.2 && sy < rs.t + rs.h;
      if (text !== clockText) {
        clockText = text;
        if (ct) ct.textContent = text;
        if (rsNear) tally.publish();
      } else if (rsNear && !nearReceipt) tally.publish();
      nearReceipt = rsNear;
      root.classList.toggle("rec", !!rs && sy > rs.t - H * 0.5);
      /* the "What artists earn" pill shows once you are past the first screen, and steps aside over the calculator and the receipt */
      if (cp) {
        const inMoney = !!mo && sy > mo.t - H * 0.8 && sy < mo.t + mo.h;
        cp.classList.toggle("o", open && sy > H * 0.5 && !inMoney && !(rs && sy > rs.t - H));
      }
      /* the nav turns to ink over the light Who it's for panels, and gets its bar over the dark sections that need one */
      root.classList.toggle("lite", !!wh && sy + 42 > wh.t && sy + 42 < wh.t + wh.h);
      root.classList.toggle(
        "bar",
        (["how3", "mq2", "people", "money", "appb", "end"] as const).some((id) => {
          const s = secs[id];
          return !!s && sy + 10 > s.t && sy + 42 < s.t + s.h;
        }) || pillUnderNav() || (!!bl && sy + 10 > bl.t),
      );
      /* Day One: the dots draw, and the light comes up behind them */
      const jn = secs.join;
      if (jn && show("join", sy)) {
        dayOne?.draw(f.calm ? 3 : t);
        const p = P(sy, jn.t - H * 0.8, jn.t + jn.h - H);
        g = {
          w: 0.98 * P(p, 0, 0.34),
          f: mix(0.5, f.ph ? 0.62 : 0.8, p),
          x: 0,
          y: (f.ph ? 0.28 : 0.3) - 0.5,
          e: mix(0.02, f.ph ? 0.17 : 0.235, io(P(p, 0.45, 1))),
          k: 0,
          c: [1, 1, 1],
          ax: f.ph ? 1.1 : 0.86,
        };
      }
      /* the logo flight: runs every frame, on the first 42% of a screen of scroll */
      if (fly) {
        /*
         * PHONES (row 9514, Ric 10:54: "that last frame, it jumps down"). The hero lockup and the nav logo are NOT the same shape: the nav
         * mark is 26px beside a 104px wordmark and the hero's is 44px beside a 264px one, so scaling the whole lockup by its width ended
         * the flight 13px too high with a mark 30% too small, and the swap to the real nav logo then moved both. The mark and the wordmark
         * now each travel to the box of their own twin in the nav, read from the page EVERY FRAME (the nav is fixed, but a toolbar sliding or
         * a resize cannot leave an old number behind), with one easing for both, so the last frame is the nav logo and the swap changes
         * nothing. Scrolling back down runs the same path in reverse.
         */
        /* half a screen of scroll rather than 42%, and a sine ease (its fastest moment is about half the cubic's), so the same travel is spread over more frames and no frame moves far (row 9514, "make everything a little more smooth") */
        const qq = ph ? c01(Math.max(sy - 8, 0) / (H * 0.5)) : c01(sy / (H * 0.42));
        const qe = ph ? (1 - Math.cos(Math.PI * qq)) / 2 : io(qq);
        if (qq <= 0) {
          fly.m.el.style.transform = "";
          fly.w.el.style.transform = "";
        } else {
          /* ROW 9576 item 5: the hero's own box moves with the page for the first few pixels of scroll (8px at 1440) before it pins, so the start boxes read in `lgoPos` go stale by exactly that. `lgo` is a zero height box that carries no transform of its own, so how far IT has moved since then is the drift to take off the travel. Without it a desktop flight ended 8px short and the swap to the nav logo dropped it */
          const lb = lgo.getBoundingClientRect();
          const dx = lb.left - fly.x;
          const dy = lb.top - fly.y;
          for (const [part, twin] of [[fly.m, navMark], [fly.w, navWord]] as const) {
            const to = rect4(twin);
            const from = part.from;
            part.el.style.transform = `translate(${(to.l - from.l - dx) * qe}px,${(to.t - from.t - dy) * qe}px) scale(${1 + (to.w / from.w - 1) * qe},${1 + (to.h / from.h - 1) * qe})`;
          }
        }
        lgo.style.visibility = qq >= 1 ? "hidden" : "";
        root.classList.toggle("lgofly", qq < 1);
      } else {
        root.classList.remove("lgofly");
      }
      return g;
    };

    /* a solid section filling the screen hides the light, so skip drawing it */
    const covered = (f: SceneFrame) =>
      (["mq1", "how3", "who", "mq2", "people", "money", "appb", "receipt", "cta", "end"] as const).some((id) => {
        const s = secs[id];
        return !!s && s.t <= f.sy && s.t + s.h >= f.sy + f.H;
      });

    const engine = createEngine({ canvas, host: { scene, covered }, still: q.has("still") });

    /* the colour has bloomed: the light may be drawn at full strength. The words are NOT shown yet (see `land`) */
    const light = () => {
      engine.light();
      root.classList.add("lit");
    };
    /*
     * ON A PHONE THE WORDS ARRIVE WHEN THE MARK HAS LANDED, NOT WHEN THE COLOUR BLOOMS (row 9464). The black cover `#cv` goes with `.land`, and
     * `.land` is added when the opening says its mark is on the hero's (`rd:landed`), so the headline, the line and the buttons never
     * share the screen with a mark that is still flying. Fonts still loading are waited for first, because a font arriving after the
     * landing moves the headline and so the mark, which is the snap this replaces; the wait is capped.
     */
    const settle = (fn: () => void) => {
      if (document.fonts.status !== "loading") {
        fn();
        return;
      }
      let fired = false;
      const once = () => {
        if (fired) return;
        fired = true;
        clearTimeout(cap);
        document.fonts.removeEventListener("loadingdone", check);
        fn();
      };
      const check = () => {
        if (document.fonts.status !== "loading") once();
      };
      const cap = window.setTimeout(once, 2500);
      document.fonts.addEventListener("loadingdone", check);
    };
    const land = () => {
      settle(() => {
        layout();
        root.classList.add("land");
      });
    };
    const go = () => {
      if (open) return;
      light();
      /* one last measure: the opening is removed in this same step, so the hero is where it is told to be */
      layout();
      root.classList.add("land");
      open = true;
      engine.opened();
      root.classList.add("on");
      setOpening(false);
      document.body.style.overflow = "";
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data === "rd:ready") resendRef.current();
      if (e.data === "rd:bloom") {
        light();
        /* above phone width the words still come in with the colour, as signed off; the landing gate is the phone's (row 9464, "desktop 1440 must stay as it is") */
        if (!ph) root.classList.add("land");
      }
      if (e.data === "rd:landed") land();
      if (e.data === "rd:done") settle(go);
    };
    addEventListener("message", onMessage);

    const prevRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    layout();
    let timer = 0;
    if (skip) {
      root.classList.add("skip");
      go();
    } else {
      scrollTo(0, 0);
      document.body.style.overflow = "hidden";
      /*
       * THE OPENING LOADS BY ITSELF AND THE PAGE COMES IN AFTER IT (Ric, 27 December, row 9404 item 1:
       * "that is the correct mechanism"). The iframe is in the served page, the headline waits for the
       * colour (`.lit`), and the opening ends by telling us where it is done. This undoes row 9322's
       * "headline painted behind the bars". The 9 second fail-safe is for an opening that never finishes.
       */
      timer = window.setTimeout(go, 9000);
    }

    let hashDone = false;
    let lw = innerWidth;
    const onResize = () => {
      /* once the page is open a phone's toolbars sliding in and out must not re-lay it out, but while the opening plays nothing is scrolling and every size is real */
      if (open && innerWidth === lw && ph) return;
      lw = innerWidth;
      layout();
    };
    addEventListener("resize", onResize);
    /*
     * KEEP THE TARGET TRUE WHILE THE OPENING PLAYS (row 9464). Anything that moves the hero, the viewport, the visual viewport (a phone's
     * toolbars), or a font arriving, re-runs the layout, and the box is re-read and sent if it changed. This is a signature compare once a
     * frame, so it costs nothing when nothing moves.
     */
    let watchSig = "";
    let watchRaf = 0;
    const h1El = ft.querySelector<HTMLElement>("h1");
    const watch = () => {
      if (open) return;
      const vv = window.visualViewport;
      const sig = [innerWidth, innerHeight, vv?.width ?? 0, vv?.height ?? 0, ft.offsetTop, h1El?.offsetTop ?? 0, h1El?.offsetHeight ?? 0, document.fonts.status].join("|");
      if (sig !== watchSig) {
        watchSig = sig;
        lw = innerWidth;
        layout();
      } else {
        sendTarget();
      }
      watchRaf = requestAnimationFrame(watch);
    };
    if (!skip) watchRaf = requestAnimationFrame(watch);
    /* ask for the hero's fonts now, so `fonts.ready` below waits for them: it resolves at once when nothing has started loading */
    const heroFonts = Promise.all([document.fonts.load('600 1em Clash'), document.fonts.load('500 1em General')]).catch(() => []);
    void heroFonts.then(() => document.fonts.ready).then(() => {
      layout();
      if (hash && !hashDone) {
        hashDone = true;
        scrollToPart(hash, true);
      }
    });
    addEventListener("load", measure);
    /* a legacy link followed while the home page is already open (the page does not reload for a hash change) */
    const onHashChange = () => {
      const to = LEGACY_HASH[location.hash.slice(1)];
      if (to) scrollToPart(to, false);
    };
    addEventListener("hashchange", onHashChange);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(watchRaf);
      removeEventListener("message", onMessage);
      removeEventListener("resize", onResize);
      removeEventListener("load", measure);
      removeEventListener("hashchange", onHashChange);
      svhProbe.remove();
      root.removeEventListener("click", onClick, true);
      for (const ev of ACTIVE) removeEventListener(ev, onActive);
      document.body.style.overflow = "";
      history.scrollRestoration = prevRestoration;
      engine.destroy();
      dayOne?.destroy();
    };
  }, [tally]);

  return (
    <div className="sv2 sv2a" ref={rootRef}>
      <noscript>
        <style>{`.sv2 #hello .in,.sv2 #nav{opacity:1}`}</style>
      </noscript>
      <canvas id="li" ref={canvasRef} aria-hidden="true" />
      <div id="gn" aria-hidden="true" />
      <div id="cv" aria-hidden="true" />
      <SiteNav />
      <div id="cp" ref={cpRef}>
        <Link href="/#money" data-to="money" aria-label="See what artists earn. Open the calculator">
          <i />
          <em className="l1">What artists earn</em>
          <em className="l2">Artist pay</em> <span aria-hidden="true">→</span>
        </Link>
        <button
          type="button"
          aria-label="Hide this"
          onClick={() => {
            cpRef.current?.classList.add("x");
            try {
              sessionStorage.setItem("rd-cp-x", "1");
            } catch {
              /* storage can be refused; the pill is hidden for this visit either way */
            }
          }}
        >
          ×
        </button>
      </div>
      <Link id="clk" href="/#receipt" data-to="receipt" aria-label="Your attention so far. See your receipt">
        <i aria-hidden="true">
          <u />
          <u />
          <u />
          <u />
        </i>
        <span>
          <b ref={ctRef}>0:00</b> of your attention
        </span>
      </Link>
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
                <GetAppLink className="sbtn gl" placement="hero">
                  Get the app
                </GetAppLink>
              </div>
              <small>From £{PRICING.dayOne.toFixed(2)} a month. Cancel whenever you like.</small>
              {/* The Subscribe door, carried from main's #134 (rows 9583 and 9586, 9808): for somebody sent here from the app, or already a listener, who is ready to pay or to manage their account. */}
              <a className="door" href={platformSubscribeUrl}>
                Already a listener? Subscribe or manage your account
              </a>
            </div>
            <div className="lgo" aria-label="RAAYDR">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="m" src="/site-v2/img/mark.svg" alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="w" src="/site-v2/img/word.svg" alt="RAAYDR" />
            </div>
            {HELLO_FX.map((l) => (
              <div className="ln" key={l.text} data-a={l.k.join(",")}>
                {/* each sentence on a line of its own (row 9843 item 1), so a phone never breaks one mid sentence ("it. Now") */}
                {l.text.split(/(?<=\.) /).map((sentence, i) => (
                  <span className="sn" key={sentence}>
                    {i > 0 && " "}
                    {sentence}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>
        <WhoWeAre />
        <Marquee id="mq1" rows={MARQUEE_ONE} />
        <HowItWorks />
        <WhoItsFor />
        <Marquee id="mq2" rows={MARQUEE_TWO} />
        <PeopleAlgorithm />
        <Calculator />
        <Pocket />
        <Receipt tally={tally} />
        <HomeJoin />
        <JoinBand />
        <AudienceEnd faq={faqData.home} />
      </main>
      {opening && <iframe id="op" src="/site-v2/opening.html" title="RAAYDR opening" onLoad={() => resendRef.current()} />}
    </div>
  );
}
