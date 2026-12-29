# Site v2: a numbered Day One tape and free RAAYDR+ are two different numbers

Ric, 29 December 2026 at 01:02, board rows 9717 and 9715: "Yes to all your recommendations and suggestions."

## What was wrong

The site v2 audience lines said "the first 100 artists get a numbered Day One tape and RAAYDR+ free forever", and the producers and songwriters note said "the first 100 ... get their own numbered tape". That ties the tape to the RAAYDR+ cohort. They are not the same number. Production's `tape_eligibility_cap()` on 29 December reads artist 1000, listener 1000, producer_songwriter 200 and tastemaker 60, going to 100 (Codey, separate row). Free RAAYDR+ is the first 100 artists and the first 100 producers and songwriters.

## What changed

- `lib/raaydrRates.ts` gains `TAPE_LIMITS` (artists 1,000, producers and songwriters 200, tastemakers 100), separate from `FOUNDING_COHORTS` (the RAAYDR+ cohort) and from `TASTEMAKER_DAY_ONE_PLACES`. Copy reads the numbers from there and never types them.
- `audienceData.ts`: the artists join body and `DAY_ONE_AUDIENCE_NOTE` carry the wording from row 9717 verbatim.
- `HowItWorksPage.tsx`: the creators paragraph is replaced (this supersedes item 2 of row 9715 for that paragraph).
- The listener lines are untouched: they describe the £6.99 offer.

## Merge gate

The tastemaker 100 on the How it works page must not go live before Codey's change to `tape_eligibility_cap()` is on production, where tastemaker reads 60 today. Draft only; Riz checks, Ric approves.

## Tests

`lib/tapeLimitsWording.test.ts` pins the constant, the three strings and that no tape number is typed into the copy files.
