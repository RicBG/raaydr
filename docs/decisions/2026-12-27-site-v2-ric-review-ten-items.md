# Site v2, Ric's 27 December review: ten changes, and why each is the way it is

- **Date:** 27 December 2026
- **Decided by:** Ric (the ten items, board row 9348), Riz (rows 9404, the two "RIZ CALL" items: the Who it's for menu and the About passage)
- **Related:** PR #126 `deuce/site-v2`, board rows 9404, 9348, 9322, 9338
- **Status:** DECIDED

## The decision

The home page opening plays on its own on the first visit of a session and hands over to the hero without a seam. The people menu and the
Who it's for panels use the silhouettes. The marquee sits over the seam between two sections. The RAAYDR+ copy sits in a black box. Posts is
called Blog. The About callout is black text. The About passage is one pinned screen that lights word by word. The footer legals are easy
to find. `/how-it-works` is a page of its own.

## Context

Row 9322 painted the headline behind the opening's bars and deferred the opening so the page scored well in Lighthouse. Ric rejected it:
the locked opening is the first thing a visitor sees. The other nine items are his notes on the 26 December build.

## What was done, item by item

1. **Opening.** `public/site-v2/opening.html` now flies the four bars with the wordmark to the hero mark and keeps them until `rd:done`,
   so nothing fades 19px away from where the hero mark appears. The target message from `SiteHome` carries the mark's exact left, top, width
   and size, read from the hero. The iframe is in the served HTML again and is removed when the site comes in. Home page only (row 9338).
2. **Silhouettes.** s12 and s14 replaced with the Dez images, sha256 checked (`0d1a3637…74b1` and `1ae21348…4436`). The web copies are 600x800
   and the `public/silhouettes` PNGs are as supplied. Tastemakers s08 has a crisp 1.5px #e585ac keyline, on tastemakers only.
3. **Marquee as divider.** The band has no height and no background, and the marquee is laid over the seam. The neighbouring sections pad
   by the marquee's own height so no words are covered. Same rule on every homepage seam the marquee splits, and on the audience pages.
4. **RAAYDR+.** Solid black box with a hairline and a deep shadow behind the copy, as in the live `TintedSection`.
5. **Who it's for menu.** Silhouettes on each audience colour. The photo path is kept behind one constant, `MENU_PEOPLE` in `SiteNav.tsx`
   (`"silhouettes"` or `"photos"`), so Ric can switch back in a word.
6. **Blog.** Nav, footer, heading, titles and schema say "Blog". `/pulse` is kept. The index is one big post (the newest) then cards left to
   right, using `repeat(auto-fill, minmax(min(100%, 22rem), 1fr))`.
7. **About callout.** `HeroCallout` takes a `blackInk` option, used by About only. The gradient is always the pale cream wash, so on the dark page the
   inherited cream ink vanished into it.
8. **About passage.** `ScrollPassage`: the three paragraphs are one block. From 900px wide and 640px tall it is pinned for 280vh and each word goes from 16%
   to full strength with scroll position. Under that, including 390, it does not pin and the words light as the block moves up the screen,
   because a block taller than the window cannot be held still without fighting the scroll. Reduced motion: no script runs and every word is full.
9. **Footer legals.** Full opacity, 16px, underlined, 44px tap height, ruled off under the wordmark. `/terms` and `/privacy` keep the legal only
   footer (row 7729) and their signed off styling (row 9348).
10. **How it works.** `/how-it-works`: who does what for four groups, how attention turns into money, Day One, and the sign up block. Every
   figure comes from `lib/raaydrRates.ts` (directly, or through `lib/siteAudienceFigures.ts` and `lib/dayOneTerms.ts`); a test fails if a typed
   pound sign figure or percentage appears in the component. Nav, footer and the home section's button go to the page. The home section stays
   the short version.

## Options rejected

- **Keep the deferred opening of row 9322 for the Lighthouse score.** Ric ruled against it. The measured cost is below.
- **Hide the opening from Lighthouse by user agent.** That would score a page nobody sees. Not done.
- **Photos in the Who it's for menu.** Riz's call is silhouettes; the photos stay in the repo behind `MENU_PEOPLE`.
- **A timed fade for the About passage.** Ric asked for words that light as you scroll, so it is scroll linked.
- **Restyling the legal pages.** Signed off on row 9348, out of this run.

## Evidence

- Opening handover: last opening frame against first hero frame at 1440, 1280, 1024, 768 and 390, in
  `docs/decisions/assets/2026-12-27-9404/opening-handover-<width>.png`. Lockup position matches; the only differences are one pixel of
  antialiasing and film grain. Software GL, not a real GPU.
- Passage: words fully lit at 0, 25, 50, 75 and 100% of the pin were 0, 12, 59, 107 and 151 of 151; reduced motion read 151 of 151 at once.
  The block fits the window at 1920x1080, 1440x900, 1280x720, 1024x768, 1024x640 and 900x700.
- Footer: all five legal controls and the company number found, opacity 1.00, 16px, on 16 pages at 1440 and 390.
- Tests 435 of 435; `tsc` clean; `npm run lint` on this branch 0 errors and 9 warnings, on `origin/main` (df71962) 0 errors and 8 warnings. The one extra
  warning is `ArtistBackdrop.tsx`, which was already on this branch before this job.
- Lighthouse, mobile, simulated throttling, median of 5, same machine and same software GL for both, `/` on a local production build:

  | | performance | accessibility | best practices | SEO | LCP | TBT |
  | --- | --- | --- | --- | --- | --- | --- |
  | before (a815dbb, the 9322 build) | 64 | 96 | 96 | 100 | 1.2 s | 4.9 s |
  | after (this branch) | 38 | 95 | 96 | 100 | 10.3 s | 8.1 s |

## What this does not decide

- **The score fell, and the cause is the opening.** The hero text is revealed when the opening hands over, so LCP is the end of the opening. On
  this machine's software GL the opening runs to its 9 second safety timer; on a real GPU it ends earlier, so a real phone will score better
  than this. That is unmeasured here. Whether to accept the cost, shorten the safety timer, or let the hero paint under the opening is Riz's to
  take to Ric. **Answered by row 9430: see `2026-12-27-site-v2-three-fixes-from-9421.md`** (the words are painted under a cover; performance 63, LCP 1.2 s).
- I could not open live raaydr.com from this environment, so the RAAYDR+ box follows the live component's source, not a screenshot of it.
- The switch to live and the other platforms' logos on the calculators are not in this run.
