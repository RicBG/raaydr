# Site v2 takes main's three merges, keeps the Subscribe door, and no longer tells listeners to wait

- **Date:** 29 December 2026
- **Row:** 9808 (Riz). **Branch:** `deuce/site-v2`, draft PR #126. **Author:** `claude-deuce`.

## What was decided

PR #126 conflicted with `main` because #134 (Subscribe door) and #135 (RAAYDR+ wording) landed after the branch was cut. `origin/main` and then #136's branch
(`deuce/raaydr-plus-wording-site-v2`) were merged into `deuce/site-v2`. No rebase, no force push.

## How each conflict was resolved

| file | resolution |
| --- | --- |
| `lib/raaydrRates.ts` | Main's `FOUNDING_COHORTS` (artists 100, producers and songwriters 100, no tastemakers) and `TASTEMAKER_DAY_ONE_PLACES`; v2's three `SITE_ATTENTION_*` constants kept; #136's `TAPE_LIMITS` (1,000 / 200 / 100) kept. No existing figure changed. |
| `lib/faqData.ts` | v2's `withoutRival` kept; main's Day One answer (no tastemakers in the RAAYDR+ sentence). |
| `app/artists/page.tsx`, `app/producers-songwriters/page.tsx` | v2's versions (a component page and a redirect). The approved words are what v2 renders: `ArtistExtras`, `ProducerExtras`, `audienceData` and `HowItWorksPage` (checked against rows 9714 and 9717, and pinned by `lib/raaydrPlusWording.test.ts`). |
| `content/pulse/what-is-raaydr.md` | Main's table (tastemakers out of the free RAAYDR+ row). |
| `components/Nav.tsx`, `Nav.module.css`, `sections/Hero.tsx`, `Hero.module.css` | Kept deleted, as on v2. |
| `components/site-v2/shared/HowItWorksPage.tsx`, `lib/raaydrPlusWording.test.ts` (merging #136) | #136's words and test, plus `audienceData.ts` added to the files the test reads. |

## What #134 did, and where it lives on v2

#134 added `platformSubscribeUrl` (`app.raaydr.com/subscription` with `app_return` UTMs) and three places that use it: an outlined Subscribe pill in the phone bar, a
line in the open phone menu, and one underlined line under the hero button on a desktop. On v2 the constant came across unchanged and the door is:

- **Home hero:** "Already a listener? Subscribe or manage your account", under the small print, at every width, 44px tall (`components/site-v2/SiteHome.tsx`, `.door` in `site-v2.css`).
- **Open menu (phone and tablet):** "Subscribe or manage your account" under Sign up now (`SiteNav.tsx`).
- **Footer, Get RAAYDR column:** "Subscribe" (`SiteFooter.tsx`).
- **Not in the bar.** v2's bar at 1080px and below already holds the logo, Sign up now and the menu button, and above that it carries Log in, Get the app and Sign up now. #134 found a sixth item
  wrapped the old bar; this one was not tried in the v2 bar and is a question for Riz if Ric wants the pill there too.

## Listeners no longer wait on a list

Listener sign up has been open and free since raaydr-platform #1363 (`HAS_FREE_TIER` true) and the app is in both stores, so:

- `platformJoinUrl` (`app.raaydr.com/join` with `listener_join` UTMs) is the one address for a listener's call to action. `GET /join` answered 200 signed out on 29 December.
- The Listener pill on every shared signup form now shows "Create your free account" and a one line note instead of writing a waitlist row (the same mechanism tastemakers and producers use, `lib/applyInstead.ts`). The `/api/waitlist` route still accepts a listener row, so a page left open before this change is not refused.
- The listener page's two buttons go to the free account, with the visitor's own UTMs when they arrived with any.
- Fixed: the "Is RAAYDR live yet?" FAQ answer, the "invite only" comment in `siteConfig.ts`, the "before launch with your access code" line in the joined modal, the "Listeners stay on the waitlist" comments, and the "pre-launch" line in `what-is-raaydr.md`.
- **Not changed, for Riz:** `content/legal/terms.md` line 16 ("Joining RAAYDR is by invite or access code while we grow"; Riz said to change nothing else in the terms), the About page's "We're launching in waves", and the button words "Claim your spot" (`siteConfig.cta.waitlist`), which say nothing about waiting.

## Proof

Tests 560 pass (514 on the branch before the merges). `npm run lint` 0 errors, 10 warnings, the same as before the merges. `npm run build` OK. `Verify` green as a `pull_request` check on the final head. Thirty lap
WebKit check (iPhone 13 profile, production build, 5 pages, 150 hops): 0 crashes, 0 failed hops, peak 2,064 MB, view transitions 0 (`assets/2026-12-29-9808/`). Software rendered WebKit on Linux, not a real iPhone.
