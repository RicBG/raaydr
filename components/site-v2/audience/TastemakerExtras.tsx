"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { TASTEMAKER_DAY_ONE_PLACES } from "@/lib/siteAudienceFigures";
import { calm, useOnce } from "./motion";

/*
 * WHAT LIVE /tastemakers HAS AND THE FIRST SITE V2 PORT LEFT OUT (row 9237, Ric 12:24, 26 December). The words are live's own
 * (`app/tastemakers/page.tsx` on origin/main); no sentence names a rival service, and the one number, the places, is read
 * from `lib/siteAudienceFigures.ts` where its source is written down. Every piece is drawn finished in the server markup;
 * script only arms the movement and reduced motion never does.
 */

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

const POINTS = [
  { title: "A ringfenced fund.", body: "The tastemaker fund is carved out before anything else. It exists only to reward taste." },
  { title: "Reputation that compounds.", body: "Every early call you get right builds a track record everyone can see." },
  { title: "Real influence.", body: "No playlist payola. Your picks rise because people rate them." },
] as const;

/** Live's three numbered points, as a short row under "Three things you do", with its line "Not follower counts..." */
export function TastemakerPoints() {
  const ref = useOnce<HTMLDivElement>(0.3);
  return (
    <section id="tp" className="solid" aria-label="What the fund is for">
      <p className="tpn">Not follower counts. Not industry connections. Ears.</p>
      <div className="tpl" ref={ref}>
        {POINTS.map((p, i) => (
          <article key={p.title} className="tpc" style={style({ "--i": i })}>
            <i aria-hidden="true">{String(i + 1).padStart(2, "0")}</i>
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/** "No one can buy their way onto your list." One bold line, then live's body, its words coming in one at a time. */
export function NoBuyLine() {
  const ref = useOnce<HTMLElement>(0.35);
  const words = "No one can buy their way onto your list.".split(" ");
  return (
    <section id="nobuy" ref={ref} className="solid lt" aria-labelledby="nobuy-h">
      <h2 id="nobuy-h" aria-label="No one can buy their way onto your list.">
        {words.map((w, i) => (
          <span key={i} aria-hidden="true" style={style({ "--i": i })}>
            {w}{" "}
          </span>
        ))}
      </h2>
      <p>
        Tastemakers rise because people rate their picks, not because someone paid for placement. Every pick public, every
        track record visible. Your name means something here.
      </p>
      <p className="nbn">You&apos;ve done this for free your whole life. Time to do it somewhere that pays.</p>
    </section>
  );
}

/**
 * "100 Day One tastemaker places." A hundred seats that fill, one by one, as the section scrolls into view; the count under
 * them writes to one element per change, not to React state. Without script, or with reduced motion, all of them are filled.
 */
export function SeatGrid() {
  const secRef = useRef<HTMLElement>(null);
  const total = TASTEMAKER_DAY_ONE_PLACES;

  useEffect(() => {
    const sec = secRef.current;
    if (!sec || calm()) return;
    const seats = [...sec.querySelectorAll<HTMLElement>(".st i")];
    const out = sec.querySelector<HTMLElement>("[data-seat-count]");
    sec.classList.add("live");
    let shown = -1;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.9 - r.top) / (r.height * 0.6 + innerHeight * 0.1)));
      const n = Math.round(p * total);
      if (n === shown) return;
      seats.forEach((s, i) => s.classList.toggle("on", i < n));
      if (out) out.textContent = String(n);
      shown = n;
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
  }, [total]);

  return (
    <section id="seats" ref={secRef} className="solid" aria-labelledby="seats-h">
      <div className="g">
        <div>
          <h2 id="seats-h">{total} Day One tastemaker places.</h2>
          <p>Every seat we add divides the same fund, so we are not adding many.</p>
          <p className="b">Nothing comes back to us.</p>
          <p>Any part of the tastemaker fund nobody earns goes to the artists. It never comes back to us.</p>
        </div>
        <div className="sg">
          <div className="st" role="img" aria-label={`${total} seats`}>
            {Array.from({ length: total }, (_, i) => (
              <i key={i} className="on" />
            ))}
          </div>
          <p className="sc" aria-hidden="true">
            <b data-seat-count>{total}</b> of {total}
          </p>
        </div>
      </div>
    </section>
  );
}
