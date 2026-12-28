import { DAY_ONE_NEXT_BAND, PRICING } from "./raaydrRates";

export type SiteMode = "waitlist" | "live";

export const siteConfig = {
  mode: "waitlist" as SiteMode, // "waitlist" | "live"
  // Pricing reads from the single source of truth in raaydr-rates.ts.
  pricing: {
    dayOne: PRICING.dayOne,
    dayOneNext: PRICING.dayOneNext,
    standard: PRICING.standard,
    plus: PRICING.plus,
    dayOneCap: PRICING.dayOneCap,
    dayOneFirstBand: PRICING.dayOneFirstBand,
    dayOneNextBand: DAY_ONE_NEXT_BAND,
  },
  cta: {
    waitlist: { primary: "Claim your spot", closing: "Claim your spot" },
    live: { primary: "Start listening", closing: "Become a member" },
  },
};

export const ctaCopy = () => siteConfig.cta[siteConfig.mode];

// The platform's sign in page. app.raaydr.com is the production domain of the
// raaydr-platform-web Vercel project, read from that project's domain list.
// There is no sign up link beside it on purpose: platform signup is invite only.
export const platformLoginUrl = "https://app.raaydr.com/login";

/*
 * THE SUBSCRIBE DOOR, board row 9583 (Ric, 28 December 2026, 15:10). Somebody who joined in the
 * app pays on the web, and the app's "Want the rest?" link lands on this site's home page, where
 * the only account link used to be Log in, which then lands a listener on Discover rather than on
 * the page that takes payment.
 *
 * One constant with the UTMs inside it, for the reason `APPLY_UTMS` below gives: a UTM typed at
 * each button is a campaign that splits in two. Read off production on 28 December 2026: a
 * signed-out request for this path answers 307 to `/login?...&next=%2Fsubscription` with the UTMs
 * kept, and the login form sends an explicit `next` on to `/subscription` after sign in.
 */
export const platformSubscribeUrl =
  "https://app.raaydr.com/subscription?utm_source=raaydr_site&utm_medium=web&utm_campaign=subscribe_door";

/*
 * THE PLATFORM APPLICATION FORMS, and the UTMs are part of the URL rather than added by a
 * caller. Board rows 5347 and 5369, Ric 11 November.
 *
 * `tastemaker` is the form `apply_as_tastemaker` sits behind, confirmed live in Deuce's walk on
 * row 5289; `artist` is the artist application the site's old "join the waitlist" buttons used
 * to collect in a list of our own.
 *
 * **WHY A CONSTANT RATHER THAN THE URL AT EACH BUTTON.** A UTM typed at a call site is a UTM
 * that will be typed differently at the next one, and then a campaign splits into two rows in
 * the email tool and neither reads as the truth. One string per form, every button reads it.
 *
 * **AND WHY THERE IS NO LISTENER ENTRY.** Listeners stay on the waitlist until the app is in
 * the stores (Ric, 29 October). An entry here would be a path to a form that does not accept
 * them, and the absence is the rule rather than an oversight.
 */
const APPLY_UTMS = "utm_source=raaydr_site&utm_medium=web&utm_campaign=tastemakers";

/*
 * `producer` is `/apply/producer`, the producer and songwriter application on the platform (board
 * row 8065, Ric 12 December: they apply with examples of their work, like tastemakers). The page
 * exists only once the platform's pull request for it has merged, so this change is merged AFTER
 * that one: until then the button would be a 404.
 *
 * THE PRODUCERS PAGE AND EVERY SHARED FORM USE IT. Row 8086 (Ric, 13 December): the application
 * lives in all the form places on the site, so `applicationUrlFor("songwriter_producer")` answers
 * this URL and the "Songwriter or Producer" pill sends people here the way the Tastemaker pill
 * does (row 6063), on every page that carries the form, and the waitlist route refuses the role.
 */
const PRODUCER_APPLY_UTMS = "utm_source=raaydr_site&utm_medium=web&utm_campaign=producer_apply";

export const applyUrl = {
  tastemaker: `https://app.raaydr.com/apply/tastemaker?${APPLY_UTMS}`,
  producer: `https://app.raaydr.com/apply/producer?${PRODUCER_APPLY_UTMS}`,
} as const;

/*
 * THERE IS NO `artist` ENTRY HERE, AND THAT IS A FINDING RATHER THAN AN OMISSION.
 *
 * Board row 5369 asks for the site's artist "join the waitlist" and "claim your spot" buttons to
 * point at "the artist application on the platform", the way the tastemaker one now points at
 * `/apply/tastemaker`. Two things make that the wrong change:
 *
 *   1. **There is no such page.** `app.raaydr.com/apply` does not exist: the platform's only
 *      apply route is `/apply/tastemaker`. A button pointing there is a 404.
 *   2. **Artists already apply from THIS site, on purpose.** `WaitlistForm` detects an artist
 *      role and calls `submitArtistApplication`, which posts `apply_to_raaydr` to the platform
 *      straight from the visitor's browser. `lib/artistApplication.ts` says at length why that
 *      must not move behind any server hop: `apply_to_raaydr` reads the applicant's address from
 *      Cloudflare's `cf-connecting-ip` and caps applications at twenty per address per hour, so
 *      routing them through anything of ours turns that cap into a count of EVERYBODY and
 *      silently drops the twenty-first real applicant in any hour -- on the day paid advertising
 *      sends this form its heaviest traffic.
 *
 * So an artist filling that form is already filing an application, not joining a list. What is
 * left is a WORDING question -- the buttons still say "claim your spot", which sounds like a
 * list -- and that is Riz's copy call, raised on the board rather than guessed at here.
 */
