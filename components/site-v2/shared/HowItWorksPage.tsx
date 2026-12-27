import Link from "next/link";
import PageHero from "./PageHero";
import PageJoin from "./PageJoin";
import { CANONICAL, FOUNDING_COHORTS, MODELLED_SHARE_NOTE, PAYOUT, PRICING, REFERRAL_REWARD, SPLIT } from "@/lib/raaydrRates";
import { DAY_ONE_TERMS } from "@/lib/dayOneTerms";
import { withoutRival } from "@/lib/faqData";
import { SPLIT_EXAMPLE, SPLIT_EXAMPLE_YOU_GET, gbp } from "@/lib/siteAudienceFigures";

/*
 * THE HOW IT WORKS PAGE (row 9404 item 10). It was `/#how3` on the home page and a 404 on the live site. The home page keeps its three
 * big lines as the short version and links here for the rest.
 *
 * Built in four parts: who does what (a short run of steps for each of the four groups), how attention turns into money, Day One, and
 * the way in. EVERY FIGURE IS READ FROM `lib/raaydrRates.ts` (or `lib/siteAudienceFigures.ts`, which reads it): the price, the split,
 * the payout minimum, the referral reward, the Day One cap and the worked examples. Nothing here is typed as a number, and a test fails
 * if a pound sign or a percentage turns up as a literal in this file.
 *
 * Copy: UK spelling, no dashes of any kind, RAAYDR is "a music streaming platform", and likes and shares only ever move the chart. They
 * never earn money or rewards.
 */

type Who = {
  key: string;
  colour: string;
  name: string;
  line: string;
  href: string;
  cta: string;
  steps: [string, string][];
};

const WHO: Who[] = [
  {
    key: "listeners",
    colour: "#3bce7b",
    name: "Listeners",
    line: "Your subscription follows your ears.",
    href: "/for-listeners",
    cta: "For listeners",
    steps: [
      ["Sign up and play", "Play the songs artists have opened up to everyone, in full, for free."],
      ["Subscribe", "Your money is shared between the artists you play, by how long you listen to each one."],
      ["Get closer", "Play someone more and their Front Row opens: early drops, bonus tracks, money off merch and tickets. Likes and shares push them up the chart."],
    ],
  },
  {
    key: "artists",
    colour: "#eba83a",
    name: "Artists",
    line: "You are paid for the attention your fans give you.",
    href: "/artists",
    cta: "For artists",
    steps: [
      ["Apply and upload", "Uploading is free and your masters stay yours. No label, no gatekeeper."],
      ["Credit everyone", "Add the producers, songwriters and features, with their shares, when the track goes up."],
      ["Get paid every month", "Your share follows who listened and for how long. You see who showed up, and it lands in your bank once you reach the minimum."],
    ],
  },
  {
    key: "credits",
    colour: "#3fc8d6",
    name: "Producers and songwriters",
    line: "Your name is on the credits. Your money is too.",
    href: "/producers",
    cta: "For producers and songwriters",
    steps: [
      ["Be credited", "The artist adds you and your share when the song goes up."],
      ["Claim it", "Got released work with your name on it? Apply and we check the credit."],
      ["Paid direct", "Your share is worked out from the split and paid to you every month. Nobody to chase."],
    ],
  },
  {
    key: "tastemakers",
    colour: "#e585ac",
    name: "Tastemakers",
    line: "Put someone on. Get paid for it.",
    href: "/tastemakers",
    cta: "For tastemakers",
    steps: [
      ["Show your track record", "Radio show, playlist, blog, the group chat everyone asks for music. Apply with the links."],
      ["Pick, cosign, build", "Choose a Must hear, back an artist in public and build playlists with your name on them."],
      ["Earn when people listen", "A ring fenced share of every subscription is paid out for the picks people play, and you earn for each paying listener you bring."],
    ],
  },
];

const BAR = [
  { k: "artists", label: "Artists", pct: SPLIT.artists, note: "Follows each listener's attention" },
  { k: "tastemakers", label: "Tastemakers", pct: SPLIT.tastemakers, note: "A ceiling. What is not paid out goes back to the artists" },
  { k: "raaydr", label: "RAAYDR", pct: SPLIT.raaydr, note: "What keeps the platform running" },
] as const;

export default function HowItWorksPage() {
  return (
    <main className="v2p dk hw">
      <PageHero
        eyebrow="How it works"
        title="One subscription. Everyone gets paid."
        lead="You listen. We count it. The money lands with the people who made what you played."
      />

      <section className="hw-who container" aria-labelledby="hw-who-h">
        <h2 id="hw-who-h" className="hw-h">
          Who does what
        </h2>
        <ol className="hw-rows">
          {WHO.map((w) => (
            <li key={w.key} className="hw-row" style={{ "--c": w.colour } as React.CSSProperties}>
              <div className="hw-rowh">
                <p className="hw-name">
                  <i aria-hidden="true" /> {w.name}
                </p>
                <h3>{w.line}</h3>
                <Link className="hw-lk" href={w.href}>
                  {w.cta}
                </Link>
              </div>
              <ol className="hw-steps">
                {w.steps.map(([t, d], i) => (
                  <li key={t}>
                    <span className="hw-n" aria-hidden="true">
                      {i + 1}
                    </span>
                    <b>{t}</b>
                    <span>{d}</span>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      </section>

      <section className="hw-money container" aria-labelledby="hw-money-h">
        <div className="hw-mt">
          <p className="ph2e">
            <em aria-hidden="true">//</em> The money
          </p>
          <h2 id="hw-money-h" className="hw-h">
            How attention turns into money
          </h2>
          <p className="hw-p">
            A listener pays £{PRICING.standard} a month. After VAT, publishing royalties and card fees, what is left is shared three ways. The
            artists&rsquo; share is divided by attention, not by play count: it follows the ones each listener actually listened to.
          </p>
        </div>
        <div className="hw-mb">
          <div className="hw-bar" role="img" aria-label={BAR.map((b) => `${b.label} ${b.pct}%`).join(", ")}>
            {BAR.map((b) => (
              <span key={b.k} data-k={b.k} style={{ flexGrow: b.pct }}>
                <b>{b.pct}%</b>
                {b.label}
              </span>
            ))}
          </div>
          <ul className="hw-keys">
            {BAR.map((b) => (
              <li key={b.k} data-k={b.k}>
                <b>
                  {b.pct}% {b.label}
                </b>
                <span>{b.note}.</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="hw-ex">
          <h3>What that looks like</h3>
          <div>
          <p>{withoutRival(CANONICAL.claim)}</p>
          <p className="hw-sm">
            {CANONICAL.denominator} {MODELLED_SHARE_NOTE.attention}
          </p>
          </div>
        </div>
        <div className="hw-ex">
          <h3>Splits for everyone on the record</h3>
          <div>
          <p>
            Say a song earns {gbp(SPLIT_EXAMPLE.songEarned)} in a month and a producer or songwriter holds {SPLIT_EXAMPLE.sharePct}%. Their{" "}
            {gbp(SPLIT_EXAMPLE_YOU_GET)} is worked out from the split the artist set and paid to them directly, at the same time as the
            artist&rsquo;s own share.
          </p>
          <p className="hw-sm">An example of one song in one month.</p>
          </div>
        </div>
        <div className="hw-ex">
          <h3>Bring people in</h3>
          <div>
          <p>
            Artists and tastemakers earn {gbp(REFERRAL_REWARD.gbp)} a month for every paying listener who joins through their link, for as
            long as that listener stays. It comes out of RAAYDR&rsquo;s share, so no other artist pays for it. Creators are paid monthly once they reach
            £{PAYOUT.minimumThreshold}.
          </p>
          </div>
        </div>
      </section>

      <section className="hw-d1 container" aria-labelledby="hw-d1-h">
        <p className="ph2e">
          <em aria-hidden="true">//</em> Day One
        </p>
        <h2 id="hw-d1-h" className="hw-h">
          Be one of the first {PRICING.dayOneCap}.
        </h2>
        <div className="hw-d1g">
          <p className="hw-p">
            The first {PRICING.dayOneCap} listeners are Day Ones: {DAY_ONE_TERMS.you}. After that, RAAYDR is £{PRICING.standard}. RAAYDR+ is
            included for every Day One.
          </p>
          <p className="hw-p">
            Creators have their own Day One. The first {FOUNDING_COHORTS.artists} artists, the first {FOUNDING_COHORTS.producersAndSongwriters}{" "}
            producers and songwriters and the first {FOUNDING_COHORTS.tastemakers} tastemakers each get a numbered tape and RAAYDR+ free
            forever.
          </p>
        </div>
      </section>

      <PageJoin source="site-v2-how-it-works" />
    </main>
  );
}
