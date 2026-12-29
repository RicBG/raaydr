import { PRICING, REFERRAL_REWARD } from "@/lib/raaydrRates";
import { gbp } from "@/lib/siteAudienceFigures";

/*
 * INSIDE RAAYDR, the one list every Inside RAAYDR surface reads (rows 9560 and 9652, Ric 28 December).
 *
 * Ten features, each one component (`components/site-v2/inside`) that lives on its own page (`/inside/<slug>`), in the hub
 * (`/inside`), in the homepage mosaic, and on the audience pages it fits. The words, the colour, the audiences and whether the
 * feature is live in the app are all here, so a tile, a stage, a page and a drop cannot say four different things.
 *
 * TRUTH FIRST (row 9652 item 2). `live` was read from raaydr-platform main (4a87f24, 28 December) and from production on 28
 * December: the `feature_flags` table, `may_see_signal()`, `signal_is_open_for()` and the payout, tape and referral tables. A
 * feature that is not live in the app carries the small "Landing after launch" tag, as on the For Artists deck, and its words only
 * say what is true today. The full table is on board row 9652's PROGRESS row. Change `live` here and nowhere else.
 *
 * NO FIGURE IS TYPED. The two numbers on this page, the referral reward and the Day One cap, are read from `lib/raaydrRates.ts`.
 * There are no public numbers and no streaming service names. UK spelling, no dashes of any kind.
 */

export type InsideAudience = "listeners" | "artists" | "producers" | "songwriters" | "tastemakers";

export type InsideSlug =
  | "attention-engine"
  | "front-row"
  | "wild-card"
  | "signal"
  | "tastemakers"
  | "splits"
  | "community"
  | "day-one"
  | "raaydr-plus"
  | "bring-people-in";

export type InsideFeature = {
  slug: InsideSlug;
  /** the name on the tile and the page title */
  name: string;
  /** the one line under the name on a tile */
  kicker: string;
  /** the big line on a stage and a page */
  headline: string;
  /** two or three plain lines */
  lines: readonly string[];
  /** a little more depth, for the feature's own page */
  depth: readonly { h: string; p: string }[];
  /** the page's meta description */
  description: string;
  /** which product visual `InsideVisual` draws */
  visual: InsideSlug;
  /** the feature's colour: the audience colours of the site where the feature belongs to one, the site's spectrum otherwise */
  colour: string;
  /** is it live in the app today? false carries the "Landing after launch" tag */
  live: boolean;
  /** who it is for, from the table on board row 9558 */
  audiences: readonly InsideAudience[];
  /** where a visitor can read more elsewhere on the site, after the feature's own page */
  more?: { label: string; href: string };
};

export const LANDING_AFTER_LAUNCH = "Landing after launch";

export const INSIDE_FEATURES: readonly InsideFeature[] = [
  {
    slug: "attention-engine",
    name: "Attention engine",
    kicker: "How listening becomes pay",
    headline: "Every second you listen is counted.",
    lines: [
      "Your subscription follows your ears. It is shared between the artists you play, by how long you listen to each one.",
      "Likes and shares push an artist up the chart. They never move the money.",
      "Artists see how long people stay, and the fans who choose to show their name.",
    ],
    depth: [
      {
        h: "Listening is the measure",
        p: "A play is not a tick on a counter. What counts is the time you spend with an artist, so someone who stays for the whole record is worth more than a hundred people who skip.",
      },
      {
        h: "Everyone you play is paid",
        p: "There is no pool for the biggest names to drain. Your subscription is split across the artists you actually played, in proportion to your listening.",
      },
    ],
    description:
      "The attention engine is how RAAYDR turns listening into pay: your subscription is shared between the artists you play, by how long you listen to each one.",
    visual: "attention-engine",
    colour: "#7c4dff",
    live: false,
    audiences: ["artists"],
    more: { label: "Where the money goes", href: "/how-it-works" },
  },
  {
    slug: "front-row",
    name: "Front Row",
    kicker: "Earn your way closer",
    headline: "Play someone more and their Front Row opens.",
    lines: [
      "Front Row is earned. Listening is the floor, and everything you do for an artist lifts you.",
      "The artist chooses what each band unlocks: early drops, bonus tracks, money off merch and tickets.",
      "Bands can move, and what you have unlocked stays unlocked.",
    ],
    depth: [
      {
        h: "Four bands",
        p: "Picked up, Tuned in, Locked in and Front Row. RAAYDR sets the bands, and each artist decides what is waiting at each one.",
      },
      {
        h: "Artists can open the door too",
        p: "An artist can let someone in with a code, a QR at a gig, or by picking a fan they can already see. Fans that stay private are reached by code and never unmasked.",
      },
    ],
    description:
      "Front Row on RAAYDR: play an artist more and their Front Row opens, with early drops, bonus tracks and money off merch and tickets.",
    visual: "front-row",
    colour: "#f07a2a",
    live: true,
    audiences: ["listeners", "artists"],
  },
  {
    slug: "wild-card",
    name: "Wild Card",
    kicker: "A hand of new songs",
    headline: "A hand of songs you would never have found.",
    lines: [
      "Wild Card deals you songs from independent artists you have not played yet.",
      "The hand comes from the genres you actually listen to, so it knows you better the more you play.",
      "It sits beside Must hear and Signal, so there is always a new way in.",
    ],
    depth: [
      {
        h: "Dealt from your taste",
        p: "Wild Card reads what you really listen to, then reaches past it. Expect the artist you were always going to love and had no way to meet.",
      },
      {
        h: "Every card is a person",
        p: "Each song comes from an independent artist, with their name, their page and their Front Row one tap away.",
      },
    ],
    description:
      "Wild Card on RAAYDR deals you a hand of songs from independent artists you have not played yet, chosen from the genres you actually listen to.",
    visual: "wild-card",
    colour: "#eba83a",
    live: true,
    audiences: ["listeners", "artists"],
  },
  {
    slug: "signal",
    name: "Signal",
    kicker: "Short clips, full songs",
    headline: "Short clips. The full song one tap away.",
    lines: [
      "Artists post short clips, one full screen at a time.",
      "Every clip is checked before anyone sees it.",
      "Tap through and the full song starts in the player.",
    ],
    depth: [
      {
        h: "Made by the artist",
        p: "A clip is the artist's own, posted from their Backstage or the app. They confirm they have the rights, and a clip made with AI says so.",
      },
      {
        h: "Nothing plays over your music",
        p: "Opening a clip pauses what you were playing, and Full song hands straight back to the player.",
      },
    ],
    description:
      "Signal on RAAYDR is short clips from artists, one full screen at a time, with the full song one tap away.",
    visual: "signal",
    colour: "#3fc8d6",
    live: false,
    audiences: ["listeners", "artists"],
  },
  {
    slug: "tastemakers",
    name: "Must hear and Cosign",
    kicker: "A name on the line",
    headline: "A tastemaker puts their name to it.",
    lines: [
      "A Must hear is a tastemaker saying you should hear this song. It is public and dated, and they can take it back.",
      "A Cosign is a tastemaker vouching for an artist, and it shows on their page.",
      "No one can buy their way onto a tastemaker's list.",
    ],
    depth: [
      {
        h: "Reputations on the line",
        p: "A pick carries the tastemaker's name and the day they made it. If they keep backing the right people early, their name means something. That is the whole point.",
      },
      {
        h: "Two marks, two promises",
        p: "The note says this song is worth your time. The signature says this artist is worth following.",
      },
    ],
    description:
      "Must hear and Cosign on RAAYDR: a tastemaker puts their name to a song or an artist, publicly, with a date, and can take it back.",
    visual: "tastemakers",
    colour: "#e585ac",
    live: true,
    audiences: ["tastemakers", "listeners"],
    more: { label: "For tastemakers", href: "/tastemakers" },
  },
  {
    slug: "splits",
    name: "Splits",
    kicker: "Everyone on the track",
    headline: "Everyone on the track is credited.",
    lines: [
      "Artists credit everyone who worked on a song the day they upload it.",
      "Producers and songwriters claim their credit from an invitation, so it lands in their own account.",
      "Each person's share is set on the song, so nobody has to chase.",
    ],
    depth: [
      {
        h: "Set once, on the song",
        p: "The split lives with the track. Whoever is named, and whatever they were promised, is written down where everyone can see it.",
      },
      {
        h: "Claimed, never assumed",
        p: "Naming someone shows their name on the song. Their share only attaches when they accept the invitation, so a credit is never bound to the wrong person.",
      },
    ],
    description:
      "Splits on RAAYDR: artists credit everyone on a song when they upload it, and producers and songwriters claim their credit from an invitation.",
    visual: "splits",
    colour: "#8ab4ff",
    live: true,
    audiences: ["artists", "producers", "songwriters"],
  },
  {
    slug: "community",
    name: "People are the algorithm",
    kicker: "Top 8 and the Fan Wall",
    headline: "Your people shape what you hear.",
    lines: [
      "Listeners pick a Top 8 of friends. Artists show their Top 8 fans.",
      "The Fan Wall is where fans leave notes for an artist, and the artist can write back.",
      "On RAAYDR, people point people to music.",
    ],
    depth: [
      {
        h: "Top 8",
        p: "Eight people, in an order you choose. It is the quickest way to see what someone you trust is playing.",
      },
      {
        h: "The Fan Wall",
        p: "Every artist has a wall. Fans write on it, the artist answers, and the whole conversation sits with the music it is about.",
      },
    ],
    description:
      "People are the algorithm: Top 8 friends for listeners, Top 8 fans for artists, and a Fan Wall where fans write to the artists they love.",
    visual: "community",
    colour: "#f07a2a",
    live: true,
    audiences: ["listeners", "artists"],
  },
  {
    slug: "day-one",
    name: "Day One and the tapes",
    kicker: "The first listeners",
    headline: `The first ${PRICING.dayOneCap} listeners get a tape with their number on it.`,
    lines: [
      "Day One listeners get a number and a tape of their own.",
      "Their Day One price stays with them for as long as they stay subscribed.",
      "A tape is a cassette with your number and the date you joined printed on it.",
    ],
    depth: [
      {
        h: "Being early is recorded",
        p: "Your number is yours. It says you were here before anyone knew what this was going to become.",
      },
      {
        h: "A tape of your own",
        p: "It is a keepsake of being one of the first people through the door, and nobody can get one later.",
      },
    ],
    description:
      "Day One on RAAYDR: the first listeners get a Day One number, a tape of their own, and a Day One price that stays while they do.",
    visual: "day-one",
    colour: "#ffcf5a",
    live: true,
    audiences: ["listeners"],
    more: { label: "See the Day One price", href: "/#join" },
  },
  {
    slug: "raaydr-plus",
    name: "RAAYDR+",
    kicker: "Act on what you see",
    headline: "Seeing is free. Acting on it is RAAYDR+.",
    lines: [
      "Everything an artist needs to see is free on every plan.",
      "RAAYDR+ is for acting on it, like knowing which song to push next.",
      "Music is never behind RAAYDR+. Early drops, bonus tracks and exclusives stay free.",
    ],
    depth: [
      {
        h: "For artists",
        p: "Your plays, your earnings and where your fans are stay free for every artist. RAAYDR+ helps you work out what to do next: which songs are growing, where people drop off and when your fans are listening.",
      },
      {
        h: "For producers and songwriters",
        p: "The same idea for the catalogue: your credits, splits and earnings are free to see, and RAAYDR+ shows how people listen to every song you are credited on.",
      },
    ],
    description:
      "RAAYDR+ on RAAYDR: seeing is free, acting on it is RAAYDR+, and music is never behind it.",
    visual: "raaydr-plus",
    colour: "#a58bff",
    live: false,
    audiences: ["artists", "producers", "songwriters"],
  },
  {
    slug: "bring-people-in",
    name: "Bring people in",
    kicker: "The referral",
    headline: `Bring someone in and earn ${gbp(REFERRAL_REWARD.gbp)} a month.`,
    lines: [
      `Share your link. When a listener subscribes through it, you earn ${gbp(REFERRAL_REWARD.gbp)} every month they stay.`,
      "It ends when they cancel.",
      "It is paid from RAAYDR's share, so it never takes a penny from artists or tastemakers.",
    ],
    depth: [
      {
        h: "For artists and tastemakers",
        p: "Anyone with a following can bring it with them. The people you already talk to are the people most likely to love what you love.",
      },
      {
        h: "Paid from RAAYDR, not from you",
        p: "Marketing is a cost RAAYDR carries. Paying you to bring people in is part of that, so the money for artists and tastemakers is never touched.",
      },
    ],
    description:
      "Bring people in on RAAYDR: artists and tastemakers earn a monthly reward for every paying listener they bring, paid from RAAYDR's own share.",
    visual: "bring-people-in",
    colour: "#d2249f",
    live: false,
    audiences: ["artists", "tastemakers"],
    more: { label: "Work out what you could earn", href: "/tools/referral-calculator" },
  },
];

const BY_SLUG: ReadonlyMap<string, InsideFeature> = new Map(INSIDE_FEATURES.map((f) => [f.slug, f]));

export function insideFeature(slug: string): InsideFeature | undefined {
  return BY_SLUG.get(slug);
}

/** The audience pages' drops, in the order row 9558's reply table gives them (rows 9652 item 5). Ric decides the final placement. */
export const INSIDE_DROPS: Readonly<Record<InsideAudience, readonly InsideSlug[]>> = {
  listeners: ["front-row", "wild-card", "signal", "community"],
  artists: ["attention-engine", "front-row", "wild-card", "signal", "splits", "raaydr-plus"],
  producers: ["splits", "raaydr-plus"],
  songwriters: ["splits", "raaydr-plus"],
  tastemakers: ["tastemakers", "bring-people-in"],
};

export const INSIDE_FILTERS: readonly { key: "all" | "listeners" | "artists" | "producers" | "tastemakers"; label: string; colour: string }[] = [
  { key: "all", label: "Everyone", colour: "#f5f2ec" },
  { key: "listeners", label: "Listeners", colour: "#3bce7b" },
  { key: "artists", label: "Artists", colour: "#eba83a" },
  { key: "producers", label: "Producers and songwriters", colour: "#3fc8d6" },
  { key: "tastemakers", label: "Tastemakers", colour: "#e585ac" },
];

/** Does a feature belong to a filter? Producers and songwriters are one filter, as they are one panel on the home page. */
export function insideMatches(f: InsideFeature, key: string): boolean {
  if (key === "all") return true;
  if (key === "producers") return f.audiences.includes("producers") || f.audiences.includes("songwriters");
  return f.audiences.includes(key as InsideAudience);
}

export const INSIDE_PAGE = {
  title: "Inside RAAYDR",
  lead: "Everything that makes it work, in one place. Pick a feature and open it.",
  description:
    "Inside RAAYDR: the attention engine, Front Row, Wild Card, Signal, Must hear and Cosign, Splits, Day One and the rest, explained one feature at a time.",
} as const;
