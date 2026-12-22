import Link from "next/link";

/*
 * HOW IT WORKS (prototype v0.21 `#how3`): three big lines. Each one fills from grey to white as it
 * passes 72% of the way up the screen; `SiteHome` toggles `.on` on the `<li>`s.
 *
 * THE TWO BUTTONS UNDER THE LINES (row 8824, which brought them back). The prototype's own targets,
 * `#how-it-works` and `#pricing`, are whole pages that do not exist on raaydr.com yet (404 on the
 * live site, checked 22 December 2026), so Riz ruled where they go until they do: "See how it works"
 * to `/#how3`, this section, and "See the price" to the Day One block on `/` (`#join`, the prototype's
 * own id for it, which lands with its step). Step 2 left them out because their targets were 404s.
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
        <Link className="sbtn" href="/#how3">
          See how it works
        </Link>
        <Link className="lk" href="/#join">
          See the price
        </Link>
      </div>
    </section>
  );
}
