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
export const platformLoginUrl = "https://app.raaydr.com/login";

/*
 * THE LISTENER DOOR (row 9808, Riz 29 December). Listener sign up is open and the account is free: platform #1363 opened the listener
 * switch (HAS_FREE_TIER true) and the app is in the App Store and Google Play. So a listener call to action on this site goes to the free
 * account at the platform's own /join, with the site's UTMs, or to the stores (`lib/appLinks.ts`); it never asks a listener to wait on a list.
 * `visitorApplyUrl` swaps in the visitor's own UTMs when they arrived with any, exactly as it does for the application links below.
 * `GET app.raaydr.com/join` answers 200 signed out (read 29 December 2026).
 */
export const platformJoinUrl = "https://app.raaydr.com/join?utm_source=raaydr_site&utm_medium=web&utm_campaign=listener_join";

/**
 * WHERE AN ARTIST SIGNS UP (row 9817 item 7). Artists sign straight in, with no application and no approval: live on the platform since
 * raaydr-platform #1362 (`open_artist_signup`, Ric 28 December 14:47: "for artists, straight in, no more approval"). `/signup` takes an
 * invite code but does not need one, and asks the door for one itself when none is typed. `GET app.raaydr.com/signup` answers 200 signed out
 * (read 29 December 2026). This replaces the artist application the shared form used to file (`submitArtistApplication`).
 */
export const platformArtistSignupUrl = "https://app.raaydr.com/signup?utm_source=raaydr_site&utm_medium=web&utm_campaign=artist_signup";

/*
 * THE SUBSCRIBE DOOR (board rows 9583 and 9586, Ric 28 December). The app's "Want the rest?" link opens this site, and the only account link
 * here was Log in, which lands a listener on Discover, so somebody ready to pay had to go looking. This goes to the platform's own
 * /subscription page, with UTMs so the platform can tell where they came from.
 *
 * SIGNED OUT, THE PLATFORM DOES THE REST: `GET app.raaydr.com/subscription` answers 307 to `/login?...&next=%2Fsubscription` (read off production
 * on 28 December), so they sign in and come back to /subscription. No price is typed anywhere near this: /subscription draws it.
 */
export const platformSubscribeUrl =
  "https://app.raaydr.com/subscription?utm_source=raaydr_site&utm_medium=web&utm_campaign=app_return";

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
 * **AND WHY THERE IS NO LISTENER ENTRY.** A listener does not apply: they create a free account.
 * That is `platformJoinUrl` above, not an application, so it is not in this list (row 9808; before
 * the app was in the stores listeners stayed on the waitlist, Ric 29 October).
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
