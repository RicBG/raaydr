import { applyUrl, platformJoinUrl } from "@/lib/siteConfig";
import type { FaqPageKey } from "@/lib/faqData";
import {
  ARTIST_HERO_FANS,
  ARTIST_HERO_MONTHLY,
  DAY_ONE_LISTENER_LINE,
  PRICE_STANDARD,
  REFERRAL_EXAMPLE_FANS,
  SPLIT_EXAMPLE,
  SPLIT_EXAMPLE_YOU_GET,
  TASTEMAKER_BROUGHT_MONTHLY,
  TASTEMAKER_EXAMPLE,
  TASTEMAKER_PICKS_MONTHLY,
  gbp,
  referralMonthly,
} from "@/lib/siteAudienceFigures";
import { FOUNDING_COHORTS, REFERRAL_REWARD, SPLIT, TAPE_LIMITS } from "@/lib/raaydrRates";

/*
 * THE FIVE AUDIENCE PAGES, AS DATA. Ported from prototype v0.21 (`site-prototype/main.js`, the `VW`
 * table, `PW` and `PA`), row 8737 for the copy and row 8820 for the build. One component draws all five
 * (`AudienceV2.tsx`); this file is the only place a word or a figure of theirs is written.
 *
 * Every money figure is read from `lib/siteAudienceFigures.ts`, which reads `lib/raaydrRates.ts`.
 * Copy: UK spelling, no dashes of any kind, RAAYDR is "a music streaming platform", and likes and shares
 * only ever move the chart (they never earn money or rewards).
 */

export type AudienceKey = "listeners" | "artists" | "producers" | "songwriters" | "tastemakers";

export type Example = {
  heading: string;
  body: string;
  /** `count` is what the figure counts up to; a row without it is printed as it is. */
  rows: { label: string; value: string; count?: boolean }[];
  note: string;
};

/** What the Sign up now block at the bottom of the page does. */
export type JoinKind =
  | { kind: "waitlist"; role: "Listener" | "Artist"; source: string }
  | { kind: "apply"; href: string; note: string };

export type Audience = {
  key: AudienceKey;
  route: string;
  /** "For listeners": the document title is `${label} | RAAYDR`. */
  label: string;
  colour: string;
  /** The giant drifting words behind the hero, and the second row's. */
  word: string;
  word2: string;
  h1: string;
  intro: string;
  about: { heading: string; first: string; second: string };
  /** The film that plays in the About section, and its poster. Producers and songwriters share one. */
  film: "listeners" | "artists" | "producers" | "tastemakers";
  fx: { heading: string; items: [string, string][] };
  example?: Example;
  /** `button` is the page's call to action everywhere on it: hero, About, the nav pill and the Join block. "Apply now" where the
   *  audience applies (producers, songwriters, tastemakers), "Sign up now" where it joins (listeners) or signs up straight in (artists, row 9576). Row 9190. */
  join: { heading: string; body: string; button: string };
  joinAction: JoinKind;
  /** Marquee between What changes and the join block. Not on the listener page. */
  marquee: boolean;
  /** "Your taste has power here": the listener page only. */
  power: boolean;
  /** The page's meta description, og:description and twitter:description. For listeners, artists and tastemakers it is LIVE's own sentence, kept word for word (row 9257: keep the meta description of every live page). */
  description: string;
};

/** Row 9717: the tape limit and the RAAYDR+ cohort are two different numbers, both read from the rates file. */
const tapeCount = (n: number) => n.toLocaleString("en-GB");
const DAY_ONE_AUDIENCE_NOTE = `The first ${TAPE_LIMITS.producersAndSongwriters} producers and songwriters get a numbered Day One tape. The first ${FOUNDING_COHORTS.producersAndSongwriters} also get RAAYDR+ free, forever.`;

export const AUDIENCES: Record<AudienceKey, Audience> = {
  listeners: {
    key: "listeners",
    route: "/for-listeners",
    label: "For listeners",
    colour: "#3bce7b",
    word: "Listeners",
    word2: "Listeners",
    h1: "Your favourite artist should know your name.",
    intro:
      "Nobody should get the same artist page. Play someone more and you see more: behind the scenes, bonus tracks, early drops, money off merch and tickets.",
    about: {
      heading: "Here’s what changes for you.",
      first:
        "On RAAYDR, your subscription follows your ears. Play an artist and your money goes to them, shared by how long you listen.",
      second:
        "The more you listen, the more of them you get. Behind the scenes, bonus tracks, early drops, money off merch and tickets, even free months. Their Front Row opens up, and your people are right there with you.",
    },
    film: "listeners",
    fx: {
      heading: "What you get on RAAYDR.",
      items: [
        ["Your money has a direction", "It goes to the artists you play, shared by how long you listen to each one."],
        ["You’re seen", "Play someone enough and you show up in their Top listeners. You choose if your name shows."],
        ["You get let in", "Front Row opens early drops, bonus tracks and discounts on shows and merch."],
        ["People put you on", "DJs, curators and friends with taste. Real people choosing what you hear."],
        ["Get closer", "Front Row opens up an artist’s world when you show up for them."],
        ["Your data, your call", "You choose whether your name shows on an artist’s page. Nobody sees your numbers."],
      ],
    },
    join: { heading: "Be a Day One.", body: DAY_ONE_LISTENER_LINE, button: "Sign up now" },
    /* Row 9808: listener sign up is open and free, so the button goes to the free account, not to a list. */
    joinAction: { kind: "apply", href: platformJoinUrl, note: "Sign up is open and free. The app is on the App Store and Google Play." },
    marquee: false,
    power: true,
    description:
      "Every month you pay for music. On RAAYDR, your money follows what you actually play, not what an algorithm pushed at you.",
  },

  artists: {
    key: "artists",
    route: "/artists",
    label: "For artists",
    colour: "#eba83a",
    word: "Artists",
    word2: "Artists",
    h1: "Thousands of listeners. Pocket change.",
    intro:
      "RAAYDR pays you by the attention your fans give you. If they’ve got you on repeat, you get paid like it.",
    about: {
      heading: "Here’s what RAAYDR is for you.",
      first:
        "A music streaming platform that pays you by the attention your fans give you, down to the second. Your masters stay yours and uploading is free.",
      second: "See who’s listening, by name if they opt in, and give back to the fans who show up through your Front Row.",
    },
    film: "artists",
    fx: {
      heading: "Meet the people who keep you on repeat.",
      items: [
        ["See who’s listening", "By name if they opt in, plus when and where. Know your crowd before you book the room."],
        ["See what lands", "The attention wave shows the second people lock in to your song."],
        ["Give back", "Open your Front Row to the fans who show up. You choose what they get."],
        [
          "No label required",
          "Upload directly. No gatekeeper to pass, no distributor taking a cut of a cut. Your masters, your publishing, all of it stays yours.",
        ],
        [
          "Splits built in",
          "Producers, songwriters and features are credited and paid automatically, the moment your work plays. Credit everyone when you upload the track. Splits are coming soon. Every month, your share and theirs move at the same time, automatically. No invoices, no chasing.",
        ],
        ["Traceable, monthly", "See exactly which fans’ money reached you. Every month. Line by line."],
        ["Keep your masters", "Your music stays yours. Uploading is free and stays free."],
        ["Never trains AI", "Your music is never used to train AI."],
        ["Paid every month", "Straight to your bank once you reach £25."],
      ],
    },
    example: {
      heading: "Bring your fans. Get paid for every one.",
      body: `Share your link. Every fan who subscribes through it pays you ${gbp(REFERRAL_REWARD.gbp)} a month, for as long as they stay. It comes out of RAAYDR’s share, so no other artist pays for it. Bring one or a million, there’s no cap.`,
      rows: [
        ...REFERRAL_EXAMPLE_FANS.map((fans) => ({
          label: `${fans.toLocaleString("en-GB")} fans`,
          value: gbp(referralMonthly(fans)),
          count: true,
        })),
        { label: "However many you bring", value: "No cap" },
      ],
      note: "Every month, on top of what their listening pays you.",
    },
    join: {
      heading: "You’re in good company.",
      body: `The first ${tapeCount(TAPE_LIMITS.artists)} artists get a numbered Day One tape. The first ${FOUNDING_COHORTS.artists} also get RAAYDR+ free, forever. Create your account and upload your music.`,
      button: "Sign up now",
    },
    joinAction: { kind: "waitlist", role: "Artist", source: "site-v2-artists" },
    marquee: true,
    power: false,
    description:
      "On RAAYDR your income comes from your fans' subscriptions, not a global pool. Automatic splits for everyone who made the record.",
  },

  producers: {
    key: "producers",
    route: "/producers",
    label: "For producers",
    colour: "#3fc8d6",
    word: "Producers",
    word2: "Beatmakers",
    h1: "Your name’s on the credits. Your money should be too.",
    intro: "When a song you worked on gets played, your split lands every month. Nobody to chase.",
    about: {
      heading: "Here’s what RAAYDR is for you.",
      first:
        "Your split is set when the song goes up. The artist adds you and your share, and RAAYDR pays you directly, every month.",
      second: "Nobody to chase. Your name sits on the credits of every track you made, where listeners can see it.",
    },
    film: "producers",
    fx: {
      heading: "What you get.",
      items: [
        ["Set once", "The artist adds you and your share when the song goes up."],
        ["Paid direct", "Your share comes to you from RAAYDR, every month."],
        ["Credits on show", "Your name on every track you made, where listeners can see it."],
        ["A Day One number", DAY_ONE_AUDIENCE_NOTE],
      ],
    },
    example: splitExample(),
    join: {
      heading: "Got released work? Come in.",
      body: "This one is for people with songs already out and credited. Send us examples and we’ll come back to you.",
      button: "Apply now",
    },
    joinAction: {
      kind: "apply",
      href: applyUrl.producer,
      note: "Send us a few links to your work and tell us how you’re credited. We read every application.",
    },
    marquee: true,
    power: false,
    description:
      "When a song you worked on gets played, your split lands every month. Set once by the artist, paid direct by RAAYDR, with your name on the credits.",
  },

  songwriters: {
    key: "songwriters",
    route: "/songwriters",
    label: "For songwriters",
    colour: "#3fc8d6",
    word: "Songwriters",
    word2: "Writers",
    h1: "You wrote it. You should be paid for it every month.",
    intro: "When a song you wrote gets played, your split lands every month. Nobody to chase.",
    about: {
      heading: "Here’s what RAAYDR is for you.",
      first:
        "Your split is set when the song goes up. The artist adds you and your share, and RAAYDR pays you directly, every month.",
      second: "Nobody to chase. Your name sits on the credits of every song you wrote, where listeners can see it.",
    },
    film: "producers",
    fx: {
      heading: "What you get.",
      items: [
        ["Set once", "The artist adds you and your share when the song goes up."],
        ["Paid direct", "Your share comes to you from RAAYDR, every month."],
        ["Credits on show", "Your name on every song you wrote, where listeners can see it."],
        ["A Day One number", DAY_ONE_AUDIENCE_NOTE],
      ],
    },
    example: splitExample(),
    join: {
      heading: "Got released work? Come in.",
      body: "This one is for people with songs already out and credited. Send us examples and we’ll come back to you.",
      button: "Apply now",
    },
    joinAction: {
      kind: "apply",
      href: applyUrl.producer,
      note: "Send us a few links to your work and tell us how you’re credited. We read every application.",
    },
    marquee: true,
    power: false,
    description:
      "When a song you wrote gets played, your split lands every month. Set once by the artist, paid direct by RAAYDR, with your name on the credits.",
  },

  tastemakers: {
    key: "tastemakers",
    route: "/tastemakers",
    label: "For tastemakers",
    colour: "#e585ac",
    word: "Tastemakers",
    word2: "Tastemakers",
    h1: "Put someone on. Get paid for it.",
    intro:
      "You’ve been doing this for free for years. On RAAYDR, when people listen to your picks, you earn from it.",
    about: {
      heading: "Here’s what RAAYDR is for you.",
      first:
        "You’ve always been the one people ask. On RAAYDR you pick a Must hear, cosign the artists you back and build playlists with your name on them.",
      second: "When people listen to what you picked, you earn from it.",
    },
    film: "tastemakers",
    fx: {
      heading: "Three things you do.",
      items: [
        ["Pick a Must hear", "Choose the songs people need in their life. Your name sits next to them."],
        ["Cosign an artist", "Back someone publicly. It shows on their page and yours."],
        ["Build playlists", "Your covers, your order, your page."],
      ],
    },
    example: {
      heading: "Two ways it pays.",
      body: `When people listen to what you picked, you earn your share. Bring paying listeners and you get ${gbp(REFERRAL_REWARD.gbp)} a month for each one, for as long as they stay.`,
      rows: [
        {
          label: `${TASTEMAKER_EXAMPLE.followers.toLocaleString("en-GB")} followers, your picks are ${TASTEMAKER_EXAMPLE.drivenSharePct}% of their listening`,
          value: gbp(TASTEMAKER_PICKS_MONTHLY),
          count: true,
        },
        {
          label: `${TASTEMAKER_EXAMPLE.brought} paying listeners you brought`,
          value: gbp(TASTEMAKER_BROUGHT_MONTHLY),
          count: true,
        },
      ],
      note: `What a month could look like, based on your share of listening on the platform. An estimate on the ${PRICE_STANDARD} plan.`,
    },
    join: {
      heading: "Show us your track record.",
      body: "Radio show, playlist, blog, the group chat everyone asks for music. Send us the links and we’ll come back to you.",
      button: "Apply now",
    },
    joinAction: {
      kind: "apply",
      href: applyUrl.tastemaker,
      note: "Tastemakers get paid for putting people on. Apply and we’ll take a look.",
    },
    marquee: true,
    power: false,
    description:
      `Up to ${SPLIT.tastemakers}% of every subscription is ring fenced for the people who find music first. Be early and right, and the fund pays you for it.`,
  },
};

function splitExample(): Example {
  return {
    heading: "Your cut. Every month. Automatically.",
    body: `Say a song you worked on earns ${gbp(SPLIT_EXAMPLE.songEarned)} in a month and you hold ${SPLIT_EXAMPLE.sharePct}%. Your ${gbp(SPLIT_EXAMPLE_YOU_GET)} is worked out from the split and paid to you. No invoices, no chasing anyone.`,
    rows: [
      { label: "The song earned", value: gbp(SPLIT_EXAMPLE.songEarned), count: true },
      { label: "Your share", value: `${SPLIT_EXAMPLE.sharePct}%`, count: true },
      { label: "You get", value: gbp(SPLIT_EXAMPLE_YOU_GET), count: true },
    ],
    note: "An example of one song in one month.",
  };
}

export const ARTIST_HERO = { fans: ARTIST_HERO_FANS, monthly: ARTIST_HERO_MONTHLY } as const;

/*
 * WHICH FAQ SET EACH AUDIENCE PAGE SHOWS (row 9194, Ric 26 Dec 10:45). The words live in `lib/faqData.ts`,
 * the same file the live site reads, and nothing is retyped here. Producers and songwriters both show
 * `producersSongwriters` word for word until Riz rules otherwise. The four generic questions this file
 * held before (`AUDIENCE_FAQ`) are recorded in the decision record for row 9194, not carried.
 */
export const AUDIENCE_FAQ_KEY: Record<AudienceKey, FaqPageKey> = {
  listeners: "listeners",
  artists: "artists",
  producers: "producersSongwriters",
  songwriters: "producersSongwriters",
  tastemakers: "tastemakers",
};
