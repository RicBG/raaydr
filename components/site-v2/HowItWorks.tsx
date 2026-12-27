import Link from "next/link";

/*
 * HOW IT WORKS (prototype v0.21 `#how3`): three big lines. Each one fills from grey to white as it
 * passes 72% of the way up the screen; `SiteHome` toggles `.on` on the `<li>`s.
 *
 * THE TWO BUTTONS UNDER THE LINES. "See how it works" goes to the full page, `/how-it-works` (row 9404 item 10: this section is the short
 * version and that page is the long one, for listeners, artists, producers and songwriters, tastemakers, the money and Day One). "See the
 * price" goes to the Day One block on `/` (`#join`, the prototype's own id for it).
 */
const LINES = [
  {
    b: "You listen.",
    t: "It’s a streaming platform. You know the drill. All the music’s here, go and enjoy it.",
  },
  { b: "We count it.", t: "Every second is counted, and every second is rewarded." },
  {
    b: "You get closer.",
    t: "Your money lands with the artists you play. They see who showed up, your likes and shares push them up the chart, and the more you listen, the more opens up: early drops, bonus tracks, money off merch and shows, and plenty more.",
  },
] as const;

export default function HowItWorks() {
  return (
    <section id="how3" className="solid" data-k="How it works" aria-label="How it works">
      <p className="ey">How it works</p>
      <ol>
        {LINES.map((l) => (
          <li key={l.b}>
            <b>{l.b}</b>
            <span>{l.t}</span>
          </li>
        ))}
      </ol>
      <div className="bts" style={{ justifyContent: "flex-start" }}>
        <Link className="sbtn" href="/how-it-works">
          See how it works
        </Link>
        <Link className="lk" href="/#join">
          See the price
        </Link>
      </div>
    </section>
  );
}
