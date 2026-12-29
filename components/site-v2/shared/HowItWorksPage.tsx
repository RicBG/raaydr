import PageHero from "./PageHero";
import PageJoin from "./PageJoin";
import HowWho, { type HowWhoGroup } from "./HowWho";
import ListenerReceipt from "../audience/ListenerReceipt";
import { WHO_PANELS } from "../whoPanels";
import {
  CANONICAL,
  FOUNDING_COHORTS,
  MODELLED_SHARE_NOTE,
  PAYOUT,
  PRICING,
  REFERRAL_REWARD,
  TAPE_LIMITS,
} from "@/lib/raaydrRates";
import { DAY_ONE_TERMS } from "@/lib/dayOneTerms";
import { withoutRival } from "@/lib/faqData";
import { SPLIT_EXAMPLE, SPLIT_EXAMPLE_YOU_GET, gbp } from "@/lib/siteAudienceFigures";

/*
 * THE HOW IT WORKS PAGE (row 9404 item 10). It was `/#how3` on the home page and a 404 on the live site. The home page keeps its three
 * big lines as the short version and links here for the rest.
 *
 * Built in four parts: who does what (an audience switcher, `HowWho`, with a numbered line of three steps for each of the four groups),
 * the money (the receipt that follows a subscription to the artists, tastemakers and RAAYDR, then a words only note on what RAAYDR's
 * share pays for, then the worked examples), Day One, and the way in. EVERY FIGURE IS READ FROM `lib/raaydrRates.ts` (or `lib/siteAudienceFigures.ts`, which reads it): the price, the split,
 * the payout minimum, the referral reward, the Day One cap and the worked examples. Nothing here is typed as a number, and a test fails
 * if a pound sign or a percentage turns up as a literal in this file.
 *
 * Copy: UK spelling, no dashes of any kind, RAAYDR is "a music streaming platform", and likes and shares only ever move the chart. They
 * never earn money or rewards.
 */

/*
 * WHO DOES WHAT reads its colours from `whoPanels.ts`, the home page's Who it's for list, so the four groups here are
 * the same four, in the same colours, with the same colours. (Producers and songwriters are one group and one colour, as there.)
 * The words of each step are written here. Listeners step 1 and artists step 2 were replaced on row 9558 (Ric, 28 December).
 * ARTISTS STEP 1 (row 9576 item 3, Ric's ruling on row 9575): artists sign up straight in, so the step is "Sign up and upload". Tastemakers, producers and songwriters keep Apply.
 */
const panel = (id: string) => {
  const p = WHO_PANELS.find((x) => x.id === id);
  if (!p) throw new Error(`HowItWorksPage: no Who it's for panel called ${id}`);
  return p;
};

const WHO: HowWhoGroup[] = [
  {
    key: "listeners",
    colour: panel("listeners").c,
    photo: "h_listeners",
    art: "I\u2019m a",
    role: "Listener",
    name: "Listeners",
    line: "Your subscription follows your ears.",
    href: "/for-listeners",
    cta: "For listeners",
    steps: [
      ["Find your sound", "Discover independent artists through tastemakers\u2019 Must hears, Wild Card and Signal, and follow the ones that stop you in your tracks."],
      ["Subscribe", "Your money is shared between the artists you play, by how long you listen to each one."],
      ["Get closer", "Play someone more and their Front Row opens: early drops, bonus tracks, money off merch and tickets. Likes and shares push them up the chart."],
    ],
  },
  {
    key: "artists",
    colour: panel("artists").c,
    photo: "h_singer",
    art: "I\u2019m an",
    role: "Artist",
    name: "Artists",
    line: "You are paid for the attention your fans give you.",
    href: "/artists",
    cta: "For artists",
    steps: [
      ["Sign up and upload", "Create your artist account and you\u2019re in. Upload your music, set your splits and share your link."],
      ["Know your fans", "See who is listening, how long they stay and where they found you, with the fans who choose to show it by name. Deeper analytics than you have had anywhere, so you can build real relationships."],
      ["Get paid every month", "Your share follows who listened and for how long. You see who showed up, and it lands in your bank once you reach the minimum."],
    ],
  },
  {
    key: "credits",
    colour: panel("producers").c,
    photo: "h_credits",
    art: "I\u2019m a",
    role: "Producer or songwriter",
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
    colour: panel("tastemakers").c,
    photo: "h_tastemakers",
    art: "I\u2019m a",
    role: "Tastemaker",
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

export default function HowItWorksPage() {
  return (
    <main className="v2p dk hw">
      <PageHero
        eyebrow="How it works"
        title="One subscription. Everyone gets paid."
        lead="You listen. We count it. The money lands with the people who made what you played."
      />

      <HowWho groups={WHO} />

      {/*
        * THE MONEY (row 9558 item 7d). The three cards (55, 10, 35 percent) are replaced by the "who gets what" the live site draws:
        * a subscription followed through tax, publishing royalties and card fees, then what is left split between artists,
        * tastemakers (their own ring fenced share, up to a ceiling, with what is not paid out going back to the artists) and RAAYDR.
        * It is the receipt the listeners page uses, so it reads every figure from `lib/raaydrRates.ts` and none is typed here.
        */}
      <ListenerReceipt
        eyebrow="The money"
        lead="A listener's subscription is shared by attention, not by play count: each artist is paid by how long that listener actually listened to them."
      />

      <section className="hw-rs container" aria-labelledby="hw-rs-h">
        <h2 id="hw-rs-h" className="hw-h2">
          What RAAYDR&rsquo;s share pays for
        </h2>
        <p className="hw-p">RAAYDR&rsquo;s share keeps the platform going. It pays for three things.</p>
        <ul className="hw-rsl">
          <li>
            <b>Bringing listeners in</b>
            <span>
              £{REFERRAL_REWARD.gbp} a month for every paying listener an artist or tastemaker brings in, for as long as that listener stays.
            </span>
          </li>
          <li>
            <b>Marketing</b>
            <span>Telling people RAAYDR exists, so the artists on it are heard by more of them.</span>
          </li>
          <li>
            <b>Running and building the platform</b>
            <span>The team, the servers and the work of making RAAYDR better every month.</span>
          </li>
        </ul>
      </section>

      <section className="hw-money container" aria-label="Worked examples">
        <div className="hw-ex">
          <h3>What that looks like</h3>
          <div>
          <p>{withoutRival(CANONICAL.claim)}</p>
          <p className="hw-sm">
            {CANONICAL.denominator} {MODELLED_SHARE_NOTE.attention.replace("RAAYDR is pre-launch, so there is no", "There is no")}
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
            The first {PRICING.dayOneCap} listeners are Day Ones: {DAY_ONE_TERMS.you}. After that, RAAYDR is £{PRICING.standard}.
          </p>
          <p className="hw-p">
            Creators have their own Day One. The first {TAPE_LIMITS.artists.toLocaleString("en-GB")} artists, the first{" "}
            {TAPE_LIMITS.producersAndSongwriters} producers and songwriters and the first {TAPE_LIMITS.tastemakers} tastemakers each
            get a numbered tape. The first {FOUNDING_COHORTS.artists} artists and the first {FOUNDING_COHORTS.producersAndSongwriters}{" "}
            producers and songwriters also get RAAYDR+ free, forever.
          </p>
        </div>
      </section>

      <PageJoin source="site-v2-how-it-works" />
    </main>
  );
}
