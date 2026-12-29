# Site v2: the nav takes its backdrop as soon as the page scrolls

**Date:** 26 December 2026. **Board:** row 9232 (Riz's check of step 10, row 9190). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was wrong

Riz passed step 10 and raised one small item: with the page scrolled, the nav had no backdrop, so headings and body copy ran visibly behind the logo and the links (1440 `/artists`, the "for you." heading under the nav; the same at 390 under the logo). He asked for a backdrop, or to be told it is the signed-off look and that live does the same.

## What was checked, and the answer

It is not the signed-off look and live does not do the same. Live raaydr.com's header carries a `scrolled` state (read from its served stylesheet, 26 December): the canvas colour at 78%, `backdrop-filter: blur(14px)` and a one pixel hairline, with the background fading in over .35s. v2's nav only took its bar over the dark sections and while one of the page's own pills passed under it (row 9127), so over any pale or coloured stretch of text it was bare.

## What was decided

- **Audience pages (`AudienceV2`):** the bar turns on once `scrollY` is past 24px, on top of the existing rules. The bar already follows `lite`, so over the pale hero it is the pale frosted tint (`rgba(233,228,217,.86)` with a 22px blur) and over dark sections it is the dark one. At the very top, the hero is untouched.
- **Home page (`SiteHome`):** the bar turns on once the Who we are card has reached the nav (`sy + 10 > blurb.t`), and stays on for the rest of the page. It stays off across the opening film, which is why step 9 rejected "always show the bar once scrolled" on this page.
- **Pages with `PageChrome`** already carry `on bar lite` permanently, so nothing changed there.

## Options rejected

- **Match live's 78% tint and 14px blur exactly.** v2 already has its own bar, signed off in the prototype (`#nav::before`), and two backdrops on one nav would be worse than one. Using the existing bar keeps one look across the site.
- **Bar from the first pixel on the home page.** It would sit across the opening film.

## Evidence

- Local production build, class state read at each scroll position: `/artists` and `/tastemakers` bar off at 0 and on from 700 at both 1440 and 390; home bar off at 0 and on at 3000 and 6000 at both widths.
- Captures of the top 200px at 1440 and 390 on `captures/site-v2-nav-backdrop-9232`.
- `npm run lint` 0 errors, 8 warnings (same as before the change). `npm run test` 325 of 325. `npm run build` passes.
- **Not checked:** the home page between the opening and the Who we are card (the bar is deliberately off there), and a real GPU browser. Riz's check.
