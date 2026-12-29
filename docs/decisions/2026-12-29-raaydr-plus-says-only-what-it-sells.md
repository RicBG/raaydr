# RAAYDR+ wording on raaydr.com: it sells only what is not free, and tastemakers do not get it free (rows 9714 and 9715)

**Date:** 29 December 2026. **Branch:** `deuce/raaydr-plus-wording-fix`, from `origin/main` (760e6fe). **Author:** `claude-deuce`.
**Source:** board row 9714 (the copy, word for word) and row 9715 (the brief). **Ric, 29 December 00:58: "Yes to all."** That covers every
word of the copy on 9714, the terms line, and honouring tastemakers who signed up while the promise was live.

## What was wrong on `main`

1. /artists sold RAAYDR+ on fans by city, which is free (rows 2575, 2578), and on messaging fans, which is not on sale. It also carried a studio drop-ins note.
2. "25 tastemakers get RAAYDR+ free forever" was on the home FAQ, the waitlist line, the Pulse pricing table and the terms. Ric ruled on 6 November (row 5215)
   that there is no free RAAYDR+ for tastemakers.
3. The producers FAQ said RAAYDR+ is how you see earnings. The general FAQ says earnings are free for every creator.

## What changed

- `lib/raaydrRates.ts`: `FOUNDING_COHORTS` is now artists 100 and producers and songwriters 100, and nothing else. **Tastemaker places (100) are their own
  constant, `TASTEMAKER_DAY_ONE_PLACES`**, so one number can never drive both again. That is the mistake row 7376 made, and PR #119 carries it.
- `/artists` and `/producers-songwriters`: the RAAYDR+ copy from row 9714. The studio drop-ins note is gone. The claim your credit and role paragraphs stay.
- `lib/faqData.ts` (the FAQPage JSON-LD is built from the same array, so it follows): Day One offer last sentence, What is RAAYDR+?, How do I track my earnings?
- `lib/waitlistOffers.ts`: the tastemaker line is "There are 100 Day One tastemaker places."
- `content/pulse/what-is-raaydr.md`: RAAYDR+ is for artists, producers and songwriters, and the free row no longer names tastemakers.
- `content/legal/terms.md` section 10: "The first 100 artists and the first 100 producers and songwriters get RAAYDR+ free forever. If you signed up as a
  tastemaker while we offered it to tastemakers, we'll honour that." The honour sentence is new wording from Riz carrying Ric's yes. Last updated moves to 29 December 2026.
- `lib/raaydrPlusWording.test.ts` pins all of it.

## Not changed, raised on the board

- `terms.md` section 8 said "There are 25 places" for tastemakers. It now says 100, on Ric's yes of 29 December 10:18 (board row 9739), matching his 30 October ruling.
- `content/pulse/how-producers-and-songwriters-get-paid.md` line 54 says "RAAYDR+ gives both roles their own dashboards", which reads as earnings needing RAAYDR+.
  Proposed wording is on the report row, for Riz.
- The terms version still reads 1.3, because only the date was in scope.

## Not proven

Which RAAYDR+ stage 1 features exist is UNVERIFIED (row 9714 says so), hence "Landing after launch".
