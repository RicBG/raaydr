# raaydr.com gets a Subscribe door: a pill in the phone bar, a line under the hero on a desktop (rows 9583 and 9586)

**Date:** 28 December 2026. **Branch:** `deuce/subscribe-door-9586`, from `origin/main` (df71962), not `site-v2`. **Author:** `claude-deuce`.
**Source:** board row 9586 (Riz, Ric 15:17), section 2 of row 9583 moved to Deuce.

## The gap

The app's "Want the rest?" link opens the raaydr.com home page. The only account link there was Log in, which lands a listener on Discover, so somebody
ready to pay had to go looking.

## What changed

- `lib/siteConfig.ts`: `platformSubscribeUrl`, `https://app.raaydr.com/subscription?utm_source=raaydr_site&utm_medium=web&utm_campaign=app_return`. One constant,
  read by all three places below. No price is typed anywhere: `/subscription` draws it.
- **Phone and tablet (1200px and below):** an outlined 44px "Subscribe" pill in the bar beside the menu button, so it is seen without scrolling
  (measured at 390x844: y 16 to 60). The open menu carries "Subscribe or manage your account" above Log in.
- **Desktop (above 1200px):** one quiet underlined line under the hero's button, "Already a listener? Subscribe or manage your account". Every state: rest,
  hover (thicker underline), pressed, focus visible.
- `lib/subscribeDoorNav.test.ts` pins the URL and its UTMs, the three call sites, the phone pill and the absence of a price.

## Why the desktop door is not in the bar

It was built there first. The desktop bar cannot take a sixth item: with a Subscribe link beside Log in, at 1440 "Claim your spot" and the Producers
and Songwriters pill both wrapped onto two lines (the row needs about 1290px and has 1276). The bar is as it was, and the door sits where there is room.
The line is absolutely placed inside the hero's text stack, so the stack's own centring does not move and the stack's fade carries it.

## Signed out: proven on production

```
GET https://app.raaydr.com/subscription?utm_source=raaydr_site&utm_medium=web&utm_campaign=app_return
-> 307  location: /login?utm_source=raaydr_site&utm_medium=web&utm_campaign=app_return&next=%2Fsubscription
```

Read 28 December 2026 at 15:34 UTC with a signed out `curl`. **Not proven:** the second hop, that signing in at `/login` with that `next` lands on
`/subscription`. That is read from the platform's code (middleware sets `next` to the path) and not walked signed in. Signed in, `/subscription` is not
touched by this change.

## Proof

Lint 0 errors, 8 warnings, the same count as `main`. 275 tests pass. `next build` green. Captures at 390 (bar, hover, open menu) and 1440 (hero) in
`assets/2026-12-28-9586/`. Header measured at 1201, 1230, 1260, 1300 and 1440: height 76, nothing wraps, no horizontal scroll.

## Not proven

A real phone, and the Vercel preview (this agent cannot open it signed in or at all: previews are behind Vercel Authentication). The 1440 and 390 captures are
from a local `next start` in Chromium on Linux.

## Overlap

Draft PR #131 (`sonic/subscribe-door`, `claude-sonic`) built the same door before row 9590 told Sonic to leave this repository alone. Different shape: a hero link at
920px and below plus a menu item, UTM campaign `subscribe_door`, nothing on desktop. Riz chooses which one goes; they touch the same files (`Nav.tsx`,
`Hero.tsx`, `Hero.module.css`, `siteConfig.ts`) and will conflict.
