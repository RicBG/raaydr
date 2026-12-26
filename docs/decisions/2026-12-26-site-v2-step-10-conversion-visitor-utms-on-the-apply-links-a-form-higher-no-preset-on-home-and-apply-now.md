# Site v2 step 10, conversion: the apply links carry the visitor's own UTMs, listeners and artists get a form higher up, the home form presets nobody, and "Apply now" where the audience applies

**Date:** 26 December 2026. **Board:** row 9190 (Riz's review on row 9187, Ric's yes at 10:42). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was wrong, and why it mattered today

The site goes live today and the paid ads will point at it. A conversion review (row 9187) found four things, one of them a bug in attribution.

1. **The apply links ignored where the visitor came from.** `applyUrl.producer` and `applyUrl.tastemaker` in `lib/siteConfig.ts` carry `utm_source=raaydr_site`. A producer or tastemaker who arrived from a Meta ad and applied was recorded on the platform as coming from the site, so the ad got no credit for an application it paid for.
2. **Every form was at the very bottom of its page**, after the details, the worked example and the marquee. Producer, songwriter and tastemaker pages scrolled to a block that held one button to the application, so two clicks to get to a form.
3. **The home form opened on Listener**, so an artist or producer who reached home was talked to as a listener.
4. **The buttons said "Sign up now" on pages whose audience applies.**

## What was decided

- **The visitor's UTMs win, whole, and the site's tags are the fallback.** `lib/visitorApplyUrl.ts` (`withVisitorUtms`, pure) reads the five `utm_*` keys from this page's address first, then from the first-touch attribution `AttributionCapture` already stores in `sessionStorage` (so a visitor who landed on one page and clicked through to another keeps them). If any are found, the site's own `utm_*` are removed and theirs are written; they are never mixed, because a source from one place against a campaign from another reads as a real row and is not one. If none are found the link is the old address, unchanged. Values go through the same trimming as the waitlist's capture, so what reaches the platform is what the waitlist would have recorded and nothing else can ride on a UTM value.
- **Every apply link goes through it:** the producer, songwriter and tastemaker buttons, the nav pill on those pages, and the Tastemaker and Songwriter or Producer pills on every shared form (the visible button, and the click handler that sends Enter on the keyboard there). `ApplyLink` renders the site's address on the server and on first paint so nothing mismatches, then swaps in the visitor's.
- **A second `WaitlistForm` on the listener and artist pages**, in the "What it is for you" section's text column, in place of that section's button. Same props and role preset as the bottom one, sources `site-v2-listeners-top` and `site-v2-artists-top` so the email tool can tell which converts. It is on a white card in the page's own light theme (the site's form, only the button and spacing set by the page), beside the film card at 1440 and under it at 390. The bottom form is unchanged. The hero button and the nav pill on those two pages go to `#join-top`, which also still match the waitlist click tracker's `#join` selector.
- **Producer, songwriter and tastemaker:** the hero and About buttons are the apply link itself (with the UTMs above), not a scroll to `#join`.
- **`HomeJoin` no longer passes `defaultRole`.** The visitor picks; sending without one still answers "Pick the role that fits you. It shapes what we send you." (checked in a browser at 390 and 1440).
- **"Apply now" on artist, producer, songwriter and tastemaker pages:** hero, About, nav pill, mobile menu pill, join block. Listener pages and home keep "Sign up now". The words live in each audience's `join.button`, which every button on the page reads.

## What this does not cover

- **The shared footer link "Get RAAYDR / Sign up now"** is one component for all pages, so it still says "Sign up now" on the four apply pages. It points at the page's own join block, whose button says "Apply now". Raised on the board rather than split.
- **The listener page's "Your taste has power here" button** still goes to the bottom form (`#join`); it sits below the top form's place on the page.
- **The artist form's label** reads "Apply to join" only on a build with the platform variables set (`applicationsConfigured()`); the local captures were taken without them and say "Claim your spot". Whether the Vercel preview has them was not checked from here.
- **Nothing here changes what the forms ask or where they write.**
