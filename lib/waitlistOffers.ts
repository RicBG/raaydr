// The one-line offer shown under the role selector on the homepage waitlist
// forms. It changes with the role the visitor picks.
//
// Source of truth: raaydr-economics-locked.md v1.3 §1 (Google Drive), which
// sets the listener price ladder, the RAAYDR+ founding cohorts (100 artists and 100
// producers/songwriters, free forever) and, separately, the 100 Day One tastemaker
// places, which carry no RAAYDR+. Every number below is interpolated from raaydrRates
// so the copy cannot drift from the rates the rest of the site reads.
//
// Copy rules: plain, UK spelling, no em dashes or en dashes, one short line.

import { DAY_ONE_TERMS } from "./dayOneTerms";
import { FOUNDING_COHORTS, PRICING, TASTEMAKER_DAY_ONE_PLACES } from "./raaydrRates";
import type { WaitlistRoleLabel } from "./waitlistRoles";

/**
 * Listener line, and the default shown before a role is chosen.
 *
 * The default is deliberately the listener offer rather than something neutral:
 * most visitors are listeners, and an empty slot that fills in on selection
 * reads as a layout jump.
 */
export const DEFAULT_OFFER = `The first ${PRICING.dayOneCap} listeners get ${DAY_ONE_TERMS.they}. After that, RAAYDR is £${PRICING.standard}.`;

export const ROLE_OFFER: Record<WaitlistRoleLabel, string> = {
  Listener: DEFAULT_OFFER,
  Artist: `The first ${FOUNDING_COHORTS.artists} artists get RAAYDR+ free forever.`,
  "Songwriter or Producer": `The first ${FOUNDING_COHORTS.producersAndSongwriters} producers and songwriters get RAAYDR+ free forever.`,
  Tastemaker: `There are ${TASTEMAKER_DAY_ONE_PLACES} Day One tastemaker places.`,
};

/** The offer line for the currently selected role, or the default if none. */
export function offerFor(role: WaitlistRoleLabel | null): string {
  return role ? ROLE_OFFER[role] : DEFAULT_OFFER;
}
