# Site v2: the locked opening plays on the home page only, once per session

**Date:** 26 December 2026. **Board:** row 9338 (Riz, PASS on 9331 with one fix). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was decided

The locked opening (`public/site-v2/opening.html`, v1.0) plays on the home page and nowhere else, on the first visit of a session. Inner pages (About, The Pulse index and posts, Help, the tools, legal) simply load.

1. `SiteOpening` is deleted, with its mount in `app/layout.tsx` and the `.opx` styles. There is no inner page iframe any more, so nothing waits on WebGL there.
2. `shouldPlayOpening` in `lib/boot.ts` becomes `shouldPlayHomeOpening`, and `SiteHome` asks it before it plays. Same flag (`raaydr-opening` in `sessionStorage`), set at the start so a refresh does not replay it. `?opening=1` replays it. Reduced motion and a `#hash` link skip it, as before.
3. **Where storage is blocked the home page plays it**, because it cannot tell it has played. That is how the home page behaved before there was a flag. Inner pages are not affected, since they have none.

## Why

Row 9337 measured it: on a Pulse post the opening cost 16 Lighthouse points and 5 s of blocking time (71 to 55). Pulse posts are where search and AI tools send people. The design record says the opening plays on a fresh start, and the home page is the site's fresh start.

## Behaviour change to note

The home page used to play it on every load. It now plays once per session, so a visitor who goes About, then Home, sees it on Home (the first home visit), and a second Home visit in the same tab does not replay it. `?opening=1` is the way to review it again.

## Evidence

Tests, types and lint run on this branch: see the board row for the numbers. Lighthouse on a Pulse post is in the report row.
