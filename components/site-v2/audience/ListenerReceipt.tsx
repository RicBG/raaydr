"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PRICING_TIERS, TIER_LABEL, type PricingTier } from "@/lib/calculator";
import { DISTRIBUTABLE, PER_FAN, PRICING, SPLIT } from "@/lib/raaydrRates";

/*
 * "DO THE MATHS: WHERE YOUR £9.99 GOES" ON /for-listeners (row 9237, Ric 12:24, 26 December). Live's section is
 * `components/sections/WhereYourMoneyGoes.tsx` on origin/main: two steps, tax, publishing royalties and card fees come
 * off first, then what is left splits three ways, with the £6.99 and £9.99 tiers. Its words are kept (the two step labels,
 * the three names, "up to 10%", the footnote and the caption). Here it is a receipt that fills in line by line as it
 * comes into view, and each of the three slices can be tapped for its own line.
 *
 * EVERY FIGURE IS READ, NOTHING IS TYPED: the price from `PRICING`, what is left to share from `DISTRIBUTABLE` (the
 * waterfall's own output, pinned by `calculator.test.ts`), the artists' and tastemakers' pounds from `PER_FAN`, the
 * shares from `SPLIT`. RAAYDR's slice is shown as its share only, never as a pound figure: the artists' and
 * tastemakers' pennies are floored in their favour, so a third pound figure would not add up to what is left.
 *
 * The server renders the finished receipt, so a visitor without script or with reduced motion reads all of it.
 */

const style = (vars: Record<string, string | number>) => vars as CSSProperties;
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const pounds = (n: number) => `£${n.toFixed(2)}`;
const penny = (n: number) => Math.round(n * 100) / 100;

type Slice = "artists" | "tastemakers" | "raaydr";

const SLICES: { key: Slice; name: string; label: string; width: number; colour: string }[] = [
  { key: "artists", name: "Artists", label: `${SPLIT.artists}%`, width: SPLIT.artists, colour: "#eba83a" },
  { key: "tastemakers", name: "Tastemakers", label: `up to ${SPLIT.tastemakers}%`, width: SPLIT.tastemakers, colour: "#e585ac" },
  { key: "raaydr", name: "RAAYDR", label: `${SPLIT.raaydr}%`, width: SPLIT.raaydr, colour: "#3bce7b" },
];

/*
 * ROW 9558 item 7d: the same receipt is the money block on /how-it-works, so the words around it can be passed in. Left out,
 * it is exactly the /for-listeners section. Nothing here is a figure: the heading's price is still read from `PRICING`.
 */
export default function ListenerReceipt({
  eyebrow = "Do the maths",
  lead = "Every month you will see exactly which artists and tastemakers your money went to. By name.",
}: {
  eyebrow?: string;
  lead?: string;
} = {}) {
  const [tier, setTier] = useState<PricingTier>("standard");
  const [open, setOpen] = useState<Slice>("artists");
  const ref = useRef<HTMLDivElement>(null);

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
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const price = PRICING[tier];
  const left = DISTRIBUTABLE[tier as keyof typeof DISTRIBUTABLE];
  const costs = penny(price - left);
  const costsPct = Math.round((costs / price) * 100);
  const detail: Record<Slice, string> = {
    artists: `${pounds(PER_FAN.artist[tier])} of your ${pounds(price)} reaches the artists you play, shared by how long you listen to each one.`,
    tastemakers: `Up to ${pounds(PER_FAN.tastemaker[tier])} of your ${pounds(price)}. Whatever the tastemaker fund does not pay out goes to the artists.`,
    raaydr: `${SPLIT.raaydr}% of what is left after the costs in step 1.`,
  };

  return (
    <section id="maths" className="solid lt" aria-labelledby="maths-h">
      <div className="g">
        <div>
          <p className="ey">{eyebrow}</p>
          <h2 id="maths-h">Where your {pounds(price)} goes.</h2>
          <p>{lead}</p>
          <div className="tg" role="radiogroup" aria-label="Your tier">
            {PRICING_TIERS.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={tier === t} onClick={() => setTier(t)}>
                {TIER_LABEL[t]}
              </button>
            ))}
          </div>
        </div>

        <div className="rcp" ref={ref}>
          <div className="rl1" style={style({ "--i": 0 })}>
            <span>Your subscription</span>
            <b data-testid="receipt-price">{pounds(price)}</b>
          </div>

          <p className="rs" style={style({ "--i": 1 })}>
            <i>Step 1</i> Tax, publishing royalties and card fees come off first
          </p>
          <div className="rl1 dn" style={style({ "--i": 2 })}>
            <span>Tax, publishing royalties, card fees</span>
            <b data-testid="receipt-costs">
              {pounds(costs)} <small>about {costsPct}%</small>
            </b>
          </div>
          <div className="rl1 tt" style={style({ "--i": 3 })}>
            <span>What is left to share</span>
            <b data-testid="receipt-left">
              {pounds(left)} <small>about {100 - costsPct}%</small>
            </b>
          </div>

          <p className="rs" style={style({ "--i": 4 })}>
            <i>Step 2</i> What is left splits three ways
          </p>
          <div className="bar" style={style({ "--i": 5 })}>
            {SLICES.map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={open === s.key}
                aria-label={`${s.name}, ${s.label}`}
                onClick={() => setOpen(s.key)}
                style={style({ "--w": s.width, "--k": s.colour })}
              >
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <ul className="lg" style={style({ "--i": 6 })}>
            {SLICES.map((s) => (
              <li key={s.key} style={style({ "--k": s.colour })}>
                <i aria-hidden="true" />
                <span>{s.name}</span>
                <b>{s.label}</b>
              </li>
            ))}
          </ul>
          <p className="dt" aria-live="polite" data-testid="receipt-detail">
            {detail[open]}
          </p>

          <p className="fn" style={style({ "--i": 7 })}>
            The three shares are shares of what is left in step 1, not of your whole subscription, and they add up to
            100%. Whatever the tastemaker fund does not pay out goes to the artists.
          </p>
        </div>
      </div>
    </section>
  );
}
