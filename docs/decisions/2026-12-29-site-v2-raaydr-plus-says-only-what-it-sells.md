# Site v2: RAAYDR+ says only what it sells, tastemakers get places and no RAAYDR+ (rows 9714 and 9715)

**Date:** 29 December 2026. **Branch:** `deuce/raaydr-plus-wording-site-v2`, base `deuce/site-v2`. **Author:** `claude-deuce`.
**Source:** board rows 9714 (the copy) and 9715 (the brief). **Ric, 29 December 00:58: "Yes to all."** This is PR B; PR A is #135 on the live site, same
words and constants. **PR #119 is superseded** by #135 and carries Riz's wrong 100 from row 7376.

## What changed on site v2

- Same copy and constants as PR A: `FOUNDING_COHORTS` is artists 100 and producers and songwriters 100 only. `TASTEMAKER_DAY_ONE_PLACES` (100) is its own
  constant in `lib/raaydrRates.ts`, and `lib/siteAudienceFigures.ts` re-exports it so the tastemaker page reads the same number. FAQ, waitlist line, Pulse
  pricing table and terms section 10 carry the row 9714 wording and the honour sentence.
- `HowItWorksPage.tsx`: "RAAYDR+ is included for every Day One" is gone (a listener has no RAAYDR+, it is a creator tool). Artists, producers and
  songwriters get a numbered tape and RAAYDR+ free forever. Tastemakers get 100 Day One places and their tape, without RAAYDR+.
- `/artists` RAAYDR+ block: row 9714 copy, studio drop-ins line removed. The preview card showed "Message the N fans in CITY, With RAAYDR+", and fans by
  city is free, so the card now shows an example of what RAAYDR+ does: which songs are growing and fading this month. Labelled "Preview, example numbers".
- `/producers` and `/songwriters` RAAYDR+ block: row 9714 copy, claim your credit line kept. The card showed "Your split on ..., With RAAYDR+", and splits
  are free, so it now shows attention per credited song, labelled as an example. "We are building toward paying your share directly from source" is gone with
  the paragraph row 9714 replaces.
- Tests: the four that pinned the old copy now pin the new, and `lib/raaydrPlusWording.test.ts` guards the whole of it.

## Not changed, raised on the board

- `terms.md` section 8 still says "There are 25 places" for tastemakers, outside the brief.
- `content/pulse/how-producers-and-songwriters-get-paid.md` line 54 says "RAAYDR+ gives both roles their own dashboards". Proposed wording is on the report row.
- The example numbers on both cards are invented for the preview and are not anyone's listening.

## Carried to `deuce/inside-raaydr` (#133)

The same commit, plus what only that branch has: `lib/inside.ts` "like reaching your fans by city" is now "like knowing which song to push next", the artist
depth line no longer sells "a tour, a message", the producers line says credits, splits and earnings are free to see, and the `PlusTools` set piece's button
reads "Which song to push next" instead of "Tell Manchester you are coming" (messaging fans is not on sale). Plays by city stays on the piece, marked Free.
