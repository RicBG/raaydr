import Link from "next/link";

/*
 * THE WHO WE ARE CARD (prototype v0.21 `#blurb`). Step 2, board row 8818.
 *
 * It is a rounded dark card that RISES OVER THE LAST SCREEN of the hero: the stylesheet pulls it up
 * by one screen height (`margin-top: -var(--H)`), and `SiteHome` scales and squares its corners as
 * it arrives. Nothing here moves by itself; the markup is plain on purpose.
 *
 * LEFT OUT, AND WHY. The prototype's second link, "Why RAAYDR", points at `#why`, and `/why` is a 404
 * on the live site (checked 22 December 2026, row 8814). A link to nothing is a bug, so it is not
 * drawn until that page exists.
 */
const POINTS = [
  { b: "Artists get paid properly.", t: "Your subscription follows your listening, to the second." },
  { b: "Your artist knows your name.", t: "Show up for them and you’re on their radar." },
  { b: "Your people are here.", t: "Fans, DJs and curators putting each other on." },
] as const;

export default function WhoWeAre() {
  return (
    <section id="blurb" className="solid" data-k="Who we are" aria-label="Who we are">
      <div className="g">
        <h2>Music streaming where your money follows your ears.</h2>
        <div>
          <p>
            RAAYDR (say it “radar”) is music working the way it always should have. You listen, we count every
            second, and your subscription goes to the artists you actually play. Show up for an artist and they see
            you. Find something early and the people who put you on get paid too. One platform for the music, the
            artists and everyone who moves it.
          </p>
          <div className="bts">
            <Link className="sbtn" href="/#join" data-to="join">
              Sign up now
            </Link>
          </div>
        </div>
      </div>
      <ul className="pts">
        {POINTS.map((p) => (
          <li key={p.b}>
            <b>{p.b}</b> {p.t}
          </li>
        ))}
      </ul>
    </section>
  );
}
