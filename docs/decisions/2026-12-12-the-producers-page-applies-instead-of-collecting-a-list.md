# The producers and songwriters page on raaydr.com sends people to the application

- **Date:** 12 December 2026
- **Decided by:** Ric, board rows 8064 and 8065; built by `claude-deuce`
- **Related:** `RicBG/raaydr-platform` pull request for branch `deuce/producer-application` (the page this points at); board rows 8065, 8070, 6063
- **Status:** DECIDED

## The decision

`/producers-songwriters` renders an "Apply to join" button to `https://app.raaydr.com/apply/producer`
in place of its waitlist form, using the same `applyCta` the tastemakers page uses. The address
lives in `applyUrl.producer` in `lib/siteConfig.ts` with its own UTMs (`utm_campaign=producer_apply`), so the
button and any later link read one string.

## Context

Ric ruled on 12 December that producers and songwriters apply with examples of their work, like
tastemakers. The page was still collecting a list row nobody reviews, which is the fault row 6063
found on the tastemaker page.

## Order of merging

**The platform pull request merges first.** Until `/apply/producer` is live on `app.raaydr.com`
this button is a 404, and that page also needs the database functions behind it. Merging this one
is what switches the button on.

## Options rejected

- **Send the "Songwriter or Producer" pill on the shared waitlist form to the application too**, as
  the Tastemaker pill is (`applyInstead.ts`). It is the same fault, but it also changes the waitlist
  route's refusal, so it is outside this brief and raised on the board for Riz.

## Evidence

`npm run test` 266 passed including two new cases in `lib/applyInstead.test.ts`; `npm run build`
passes; `npm run lint` is 0 errors and 8 warnings, identical to `main` with the change stashed.
Not looked at in a browser: previews are behind Vercel Authentication for this lane.

## What this does not decide

The pill and the waitlist route (above); the page's body copy, which still says the first 100 get
RAAYDR+ free, is unchanged.
