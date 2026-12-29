# Site v2: the five fixes from Riz's check of row 9237 (board row 9267)

Status: done on `deuce/site-v2`, PR #126 (draft). Point 3 of row 9267 is not done here; see the end.

## What changed and why

1. **Listeners FAQ.** "Why would I pay for RAAYDR instead of Spotify or Apple Music?" is now "Why pay for RAAYDR when I already have a streaming app?". The answer is unchanged. The new site names no rival in copy. The page and its JSON-LD read the same array, so both changed together.
2. **Tastemaker places.** The hundred seats no longer fill as you scroll and the count that ran up to "100 of 100" is gone. A full count read as every place taken, and nobody has taken one (no surface implies an audience that does not exist). The seats are drawn open and still. The heading keeps "100 Day One tastemaker places." from `TASTEMAKER_DAY_ONE_PLACES`, which is production's cap.
   `FOUNDING_COHORTS.tastemakers` in `lib/raaydrRates.ts` is now 100 (Riz, row 9267). The platform's `packages/rates` `FOUNDING_COHORTS.tastemaker` already says 100, so the two now agree. Two things follow and are raised to Riz: `lib/waitlistOffers.ts` now reads "The first 100 tastemakers get RAAYDR+ free forever" on the homepage form, and the home FAQ "What's the Day One offer?" now interpolates the cohorts instead of typing "25 tastemakers". `content/legal/terms.md` and `content/pulse/what-is-raaydr.md` still say 25 and are untouched (words stay as they are on legal pages; the Pulse post is Riz's call).
3. **Join block, small text.** The note under the button, and the line above it, sit in a solid near black box instead of text over the moving dots. The artists page is on a light field and keeps its own treatment.
4. **Join block, height.** It was `calc(var(--H) * 1.9)` with the dots pinned, so about a screen of scrolling changed nothing. It is now one screen at most (`min-height: var(--H)`, `height: auto`, no sticky pin). Measured at 1440 and 390 on all three variants.
5. **Producer and songwriter card figures.** The card typed the arithmetic inline. It now calls `cutFigures` in `lib/siteHomeFigures.ts`, which composes `artistEarnings` and `producerEarnings` from `lib/raaydrRates.ts` and floors to the penny. Chain: `PER_FAN.artist.standard` (3.56) x `ATTENTION_DEFAULT` (20%) x fans = the song, x your split = your cut, x 12 = a year. At 1,000 fans and 25%: 712.00, 178.00, 2,136.00. No figure is typed in the component. `siteHomeFigures.test.ts` pins it.

## Not done here

Point 3 (the three rounded boxes, the Coming soon box and the plain list rows to take the new treatments through shared components) waits on the shared components of row 9257 point 1.
