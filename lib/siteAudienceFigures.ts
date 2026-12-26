import {
  PER_FAN,
  PRICING,
  REFERRAL_REWARD,
  SITE_ATTENTION_REGULARLY,
  floorToPence,
} from "./raaydrRates";

/*
 * EVERY MONEY FIGURE ON THE FIVE NEW AUDIENCE PAGES, IN ONE PLACE (site v2, prototype v0.21, row 8820).
 *
 * Nothing here is typed as a rate. Each figure is derived from `lib/raaydrRates.ts`, the site's single
 * source of truth for money (row 8803, answer 2), so a rate change there moves these pages with it and
 * `lib/siteAudienceFigures.test.ts` pins the arithmetic.
 *
 * WHAT IS AN EXAMPLE AND NOT A RATE, and is named as one below: a fan count, a follower count, and the
 * "song earned £400, you hold 25%" worked example. They are inputs a visitor can picture. The pages say
 * so in their own notes ("An example of one song in one month", "An estimate on the £9.99 plan").
 *
 * Money rounds DOWN to the penny with `floorToPence`, never to nearest (economics doc §3, Codey's flag 2
 * on row 8812). Whole-pound totals are floored again.
 */

/** "£1,000". Whole pounds only: the pages never print pence. */
export const gbp = (n: number): string => `£${n.toLocaleString("en-GB")}`;

const wholePounds = (n: number): number => Math.floor(floorToPence(n));

/* ---------- Artists: the hero number ---------- */

/** EXAMPLE, not a rate. "2,000 fans who play you regularly." The prototype's artist hero. */
export const ARTIST_HERO_FANS = 2000;
/** One dot is ten fans. */
export const ARTIST_HERO_FANS_PER_DOT = 10;
/** £2,136: 2,000 fans, at the "regularly" attention level, at the standard artist rate. */
export const ARTIST_HERO_MONTHLY = wholePounds(
  (ARTIST_HERO_FANS * PER_FAN.artist.standard * SITE_ATTENTION_REGULARLY) / 100,
);

/* ---------- Artists: "Bring your fans" ---------- */

/** EXAMPLES: fan counts on the card's rows. */
export const REFERRAL_EXAMPLE_FANS = [50, 200, 1000] as const;
/** What a referral pays in a month: the flat reward per paying listener, for as long as they stay. */
export const referralMonthly = (fans: number): number => fans * REFERRAL_REWARD.gbp;

/* ---------- Tastemakers ---------- */

/** EXAMPLES: 1,000 followers, your picks are 20% of their listening, and 200 paying listeners brought. */
export const TASTEMAKER_EXAMPLE = { followers: 1000, drivenSharePct: 20, brought: 200 } as const;
/** £128: followers x the standard tastemaker rate x the driven share. */
export const TASTEMAKER_PICKS_MONTHLY = wholePounds(
  (TASTEMAKER_EXAMPLE.followers * PER_FAN.tastemaker.standard * TASTEMAKER_EXAMPLE.drivenSharePct) / 100,
);
/** £200: 200 listeners x the referral reward. */
export const TASTEMAKER_BROUGHT_MONTHLY = referralMonthly(TASTEMAKER_EXAMPLE.brought);

/* ---------- Producers and songwriters ---------- */

/** EXAMPLE, not a rate: one song, one month. The split is whatever the credits say. */
export const SPLIT_EXAMPLE = { songEarned: 400, sharePct: 25 } as const;
/** £100 */
export const SPLIT_EXAMPLE_YOU_GET = wholePounds((SPLIT_EXAMPLE.songEarned * SPLIT_EXAMPLE.sharePct) / 100);

/* ---------- Prices quoted in copy ---------- */

const price = (n: number): string => `£${n.toFixed(2)}`;
export const PRICE_DAY_ONE = price(PRICING.dayOne);
export const PRICE_STANDARD = price(PRICING.standard);

/**
 * The Day One block, on every audience page. Held for as long as you stay subscribed: NEVER "yours for
 * good" (the lapse ruling, rows 8737 and 8789).
 */
export const DAY_ONE_LISTENER_LINE = `${PRICE_DAY_ONE} a month for the first ${PRICING.dayOneCap} listeners, held for as long as you stay subscribed, with your own numbered tape. After that it’s ${PRICE_STANDARD}.`;

/* ---------- Tastemakers: the Day One places ---------- */

/**
 * "100 Day One tastemaker places." Ric ruled 100 on 30 October (board row 5347). This is the cap the platform rations
 * with, not a rate: production's `founding_cohorts` row for `tastemaker` read `cap = 100` on 26 December 2026 (row 9237),
 * and the platform's `packages/rates` `FOUNDING_COHORTS.tastemaker` says 100 too (the parity check there fails if the two
 * disagree). The site's own `FOUNDING_COHORTS.tastemakers` in `raaydrRates.ts` still says 25 and is the old RAAYDR+ cohort,
 * which Ric removed from the page on row 5347; it is not what this number is, so this page does not read it. Raised on
 * the board with row 9237.
 */
export const TASTEMAKER_DAY_ONE_PLACES = 100;
