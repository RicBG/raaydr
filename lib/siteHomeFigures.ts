import {
  PRICING,
  SITE_ATTENTION_NOW_AND_THEN,
  SITE_ATTENTION_ON_REPEAT,
  SITE_ATTENTION_REGULARLY,
  SPOTIFY,
  SPOTIFY_PLAYS_PER_FAN,
  ATTENTION_DEFAULT,
  artistEarnings,
  producerEarnings,
  floorToPence,
  spotifyEquivalentStreams,
  spotifyFanEarnings,
} from "./raaydrRates";

/*
 * THE HOME PAGE CALCULATOR, "Attention pays. Here's how much." (site v2, prototype v0.21, board row 8838).
 *
 * The prototype's `sum()` typed 3.56, 0.003, 16 and 30 into a script. None of them is typed here: the
 * artist rate, the per stream rate, the plays a fan gives one artist and the three attention levels all
 * come from `lib/raaydrRates.ts`, the site's one source of money, so a rate change moves this page with it
 * and `siteHomeFigures.test.ts` pins the arithmetic against the figures Codey reproduced on row 8812.
 *
 * ROUNDING, and why the two sides differ (economics doc section 3, Codey's flag 2 on row 8812):
 *  - What RAAYDR pays an artist is floored, never rounded to nearest: whole pounds of `floorToPence`.
 *  - The "Elsewhere" figure is the competitor's side of the comparison and is a MODELLED estimate, not
 *    money RAAYDR pays. It is rounded to the nearest pound, because flooring it would understate the
 *    other side to flatter RAAYDR, which is the opposite error to the one the rule exists to stop.
 *  - Plays needed is a count, not money, and is shown to the nearest thousand as the prototype does.
 */

/** The slider's limits. Controls, not rates. The start is the prototype's: 2,000 fans, "Regularly". */
export const CALC_FANS = { min: 50, max: 10_000, step: 50, start: 2000 } as const;

/** The three "how much do they play this artist" levels, as attention shares (percent). */
export const CALC_LEVELS = [
  { label: "Now and then", share: SITE_ATTENTION_NOW_AND_THEN },
  { label: "Regularly", share: SITE_ATTENTION_REGULARLY },
  { label: "On repeat", share: SITE_ATTENTION_ON_REPEAT },
] as const;

export const CALC_START_SHARE: number = SITE_ATTENTION_REGULARLY;

export type CalcFigures = {
  /** What those fans pay one artist in a month on RAAYDR, whole pounds, floored. */
  raaydr: number;
  /** The same fans on a per stream platform, whole pounds, nearest. MODELLED. */
  elsewhere: number;
  /** How many times a fan plays the artist in a month, on the modelled side. */
  playsPerFan: number;
  /** How many times more RAAYDR pays than elsewhere, a whole number, never below 1. */
  multiple: number;
  /** Streams a per stream platform would need to pay the RAAYDR figure, to the nearest thousand. */
  streamsNeeded: number;
  /** Bar lengths, percent of the longer bar. The shorter one never drops below a visible sliver. */
  barRaaydr: number;
  barElsewhere: number;
};

/** Plays of one artist a month, per fan, at an attention share: 16 at the "Regularly" level. */
export const playsPerFanAt = (share: number): number =>
  Math.round((SPOTIFY_PLAYS_PER_FAN * share) / SITE_ATTENTION_REGULARLY);

export function calcFigures(fans: number, share: number): CalcFigures {
  const raaydr = Math.floor(floorToPence(artistEarnings(fans, share)));
  const playsPerFan = playsPerFanAt(share);
  const elsewhereExact = spotifyFanEarnings(fans, playsPerFan);
  const elsewhere = Math.round(elsewhereExact);
  const multiple = elsewhereExact > 0 ? Math.max(1, Math.round(raaydr / elsewhereExact)) : 1;
  const streamsNeeded = Math.round(spotifyEquivalentStreams(raaydr) / 1000) * 1000;
  const top = Math.max(raaydr, elsewhereExact) || 1;
  return {
    raaydr,
    elsewhere,
    playsPerFan,
    multiple,
    streamsNeeded,
    barRaaydr: (raaydr / top) * 100,
    barElsewhere: Math.max(0.6, (elsewhereExact / top) * 100),
  };
}

/** "£2,136". Whole pounds only. */
export const pounds = (n: number): string => `£${n.toLocaleString("en-GB")}`;

/** "£9.99" and "£0.003": the two prices the calculator's note quotes, read from the rates file. */
export const CALC_NOTE_PLAN_PRICE = `£${PRICING.standard.toFixed(2)}`;
export const CALC_NOTE_PER_STREAM = `£${SPOTIFY.perStream.toFixed(3)}`;

/*
 * THE PRODUCER AND SONGWRITER "YOUR CUT" CARD (row 9267 point 6). Riz asked for every input to be shown coming from the
 * rates file with the formula, and no typed figure. The chain, end to end:
 *
 *   per fan, standard tier  PER_FAN.artist.standard  (lib/raaydrRates.ts, which mirrors packages/rates in raaydr-platform)
 *   attention share         ATTENTION_DEFAULT        (20, the share CANONICAL's "a fifth" is stated at)
 *   fans, and your split    the two sliders (controls, not rates)
 *
 *   song earns per month    = fans x PER_FAN.artist.standard x ATTENTION_DEFAULT / 100        (`artistEarnings`)
 *   your cut per month      = song earns x your split / 100                                    (`producerEarnings`, catalogue share 100)
 *   your cut per year       = your cut per month x 12
 *
 * Every money figure is floored to the penny with `floorToPence`, never rounded to nearest, the same rule `calcFigures`
 * follows for what RAAYDR pays. At 1,000 fans and a 25% split: 1,000 x 3.56 x 0.20 = 712.00 a song, 712 x 0.25 = 178.00 a month.
 */
export type CutFigures = { song: number; monthly: number; yearly: number };

export function cutFigures(fans: number, splitPct: number): CutFigures {
  const song = floorToPence(artistEarnings(fans, ATTENTION_DEFAULT));
  const monthly = floorToPence(producerEarnings(fans, ATTENTION_DEFAULT, 100, splitPct));
  return { song, monthly, yearly: floorToPence(monthly * 12) };
}
