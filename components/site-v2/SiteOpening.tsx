"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { OPENING_FAILSAFE_MS, OPENING_SRC, shouldPlayOpening } from "@/lib/boot";

/**
 * THE LOCKED OPENING OVER AN INNER PAGE (row 9331 item 1).
 *
 * The cream boot curtain that used to cover About, The Pulse, Help and the rest on the first load of a session
 * is gone. In its place the same opening the home page plays (`public/site-v2/opening.html`, v1.0, locked on
 * 17 December 2026: black ground, the four bars, the colour, the letters from between them, about 4.9 seconds)
 * plays over the top of a page that is already painted.
 *
 * THE OPENING NEVER DECIDES WHEN THE PAGE COUNTS AS LOADED, and it never stands between the visitor and the page
 * (rows 9322 and 9326). Nothing here is in the served HTML. The iframe is not mounted until the page has painted
 * twice and the browser has a quiet moment, it has `pointer-events: none`, so the page can be scrolled and
 * clicked from the first frame, and a 9 second fail-safe takes it down if it never reports that it is done.
 * Reduced motion, a link to a part of a page (`#hash`) and a visitor who has already seen it this session get
 * nothing at all: `shouldPlayOpening` in `lib/boot.ts` is the whole rule.
 *
 * THE GROUND IS BLACK (locked.md: "No off white anywhere"). The page stays painted underneath, but a black ground comes in over it
 * with the opening, so the page's own words never run through the lockup, and it leaves again when the colour blooms (`rd:bloom`),
 * which is the moment the locked piece hands over to the next screen. The ground is a pseudo element of `.opx`, so fading it never
 * fades the opening itself.
 *
 * It lands on the page's own wordmark: the message below is the home page's `rd:target`, pointed at the
 * navigation's logo instead of the hero's.
 */
export default function SiteOpening() {
  const pathname = usePathname();
  const [play, setPlay] = useState(false);
  /* the black ground comes in with the frame and goes when the colour blooms (`lit`) */
  const [lit, setLit] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let storage: Storage | null = null;
    try {
      storage = window.sessionStorage;
    } catch {
      storage = null;
    }
    const go = shouldPlayOpening({
      pathname,
      search: location.search,
      hash: location.hash.slice(1),
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      storage,
    });
    if (!go) return;
    let idle = 0;
    let fail = 0;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const start = () => {
          setLit(false);
          setPlay(true);
          fail = window.setTimeout(() => setPlay(false), OPENING_FAILSAFE_MS);
        };
        if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(start, { timeout: 800 });
        else idle = window.setTimeout(start, 300);
      });
    });
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data === "rd:bloom") setLit(true);
      if (e.data === "rd:done") setPlay(false);
    };
    addEventListener("message", onMessage);
    return () => {
      cancelAnimationFrame(raf);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      clearTimeout(idle);
      clearTimeout(fail);
      removeEventListener("message", onMessage);
    };
  }, [pathname]);

  if (!play) return null;
  const aim = () => {
    const w = document.querySelector<HTMLElement>("#nav .lo .wm")?.getBoundingClientRect();
    if (!w) return;
    frame.current?.contentWindow?.postMessage(
      { rd: "target", x: w.left, y: w.top + w.height / 2 - w.width * 0.024, w: w.width },
      location.origin,
    );
  };
  return (
    <div className={lit ? "opx lit" : "opx"} aria-hidden="true">
      <iframe ref={frame} id="op" src={OPENING_SRC} title="RAAYDR opening" tabIndex={-1} onLoad={aim} />
    </div>
  );
}
