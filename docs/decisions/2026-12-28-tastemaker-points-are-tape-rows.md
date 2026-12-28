# The tastemaker points use the same numbered, scroll lit list as every other audience page

**Date:** 28 December 2026. **Board:** row 9651 item D (Riz, from Ric: rebuild the section on /tastemakers that says what a tastemaker is and does in the design language of the listeners, artists, producers and songwriters pages; keep its words). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was wrong

/tastemakers had two lists. "Three things you do" (`#fx`) already used `TapeRows`, like the other pages. The next section, the three points under "Not follower counts. Not industry connections. Ears." (`#tp`), was `WrittenPage`: a tilted sheet of paper with stamps and dashed rules, with nothing like it on the other four pages. Two lists in two languages, one under the other.

## What was decided

`TastemakerPoints` now renders `TapeRows`, the component the other pages' lists use: the same section shell (`solid tr`), heading size and measure, `// 01` number chips, the marker line under each title, divider lines between rows, the scroll lit behaviour from `useSteps`, and the section spacing tokens from item C. Numbers and marker lines use the page's own colour (orchid) like the list above it. The words are unchanged: the heading, the three titles and their sentences, and the line "What the tastemaker fund is for", which `TapeRows` now draws as an optional mono line over the heading (`kicker`, on `--rh-eyebrow-lg`). Still unsigned, because these describe how the fund works and are not promises.

Two small additions: `TapeRows` takes optional `headingId` (so the section is named by its heading, `aria-labelledby`) and `kicker`; and `#fx+#tp{padding-top:0}` so the two lists read as one run (the list above already ends with its own section padding).

## What was not changed

`WrittenPage` and its `.wp` styles stay in the repository, now used by nothing. They are not removed here, to keep this change to the section asked for; removing them is a one commit clean up if Ric agrees the signed sheet is gone for good. `#nobuy` and `#seats` are as they were.

## Checks

Static markup test: both lists carry `solid tr`, `<dl class="sl">` and `// 01`; the three points are there; `#tp` is named by its heading. Browser at 1440 and 390 on a production build: all three rows light in order as the section scrolls into view; no console errors beyond the local only Vercel analytics scripts.
