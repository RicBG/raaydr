# Site v2: the artist page puts the earnings calculator after the top form

**Date:** 26 December 2026. **Board:** row 9235 (Ric, 12:20, after seeing the step 10 top form, row 9232 thread). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was asked

Ric: after the top form section the next thing should be the calculator, then "Meet the people who keep you on repeat." `/artists` ran hero, About with the top form (`#pw`), Details (`#fx`), the referral worked example (`#ex`), the marquee, Join. It now runs hero, About with the top form, **the earnings calculator (`#money`)**, Details, worked example, marquee, Join. Artist page only; the home page's calculator stays where it is.

## What was decided

- **The same `Calculator` component, a `variant="artist"` prop.** The fan slider, the three "how much do they play this artist" levels and every figure still come from `calcFigures` in `lib/siteHomeFigures.ts`, which reads the rates file. Nothing is typed on the page, and the two pages cannot disagree.
- **Left out on the artist page, because only the home page's scroll loop moves them:** the big outlined "Attention pays" words (`.bk`) and the darkening wash (`.dk`) that darkens the home "What artists earn" section as you reach it. Both stay exactly as they were on the home page.
- **The button** goes to this page's own top form (`#join-top`) instead of the home page's `/#join`, and the "For artists" link is dropped because the visitor is already on that page. The home variant is unchanged.
- **Styles are new and scoped** (`.sv2a.sv2u #money` in `audience/audience.css`) rather than importing `home-lower.css`, which is nested under `.sv2` and carries page wide rules (`.note`, `input[type=range]`) that would reach every other section on the page. The calculator takes this page's scale from row 9127 (heading `clamp(2.25rem, 5.2vw, 4.25rem)`, body `clamp(1.05rem, 1.7vw, 1.25rem)`, section padding and the 1180px hold), on the artist amber (`--c`) with grain, ink type, ink bars and an ink slider thumb.
- **Layout:** two columns from 861px, the figures in the wider column; one column under it. No narrow column on a wide screen.
- **The nav** counts the section as a pale one (`lite`), as it does for `#ex`, so the nav takes its pale tint over the amber.

## Options rejected

- **Import `home-lower.css` onto the audience pages.** Pulls in about 230 lines of home only rules and page wide selectors.
- **A second copy of the calculator for artists.** Two copies of the figures logic is how two pages come to quote different numbers.
- **Move the home calculator.** Ric said to keep it where it is.

## Evidence

- Built HTML section order on `/artists`: `ph, pw, money, fx, ex, mq3, join, end`.
- `audience/audienceCalculator.test.tsx` (4 tests): the order; the calculator after `#join-top` and before "Meet the people who keep you on repeat"; no `.bk` or `.dk` and the button on `#join-top`; no calculator on the other four audience pages. Mutation checked: with the calculator moved after Details, three of the four fail.
- Local production build, Chromium: default £2,136 vs £96 (2,000 fans, "Regularly", the home page's own figures); at 6,000 fans and "On repeat" £12,816 vs £576. No horizontal overflow at 1440 or 390 (`scrollWidth` equals the viewport).
- Captures of sections 2 to 4 at 390 and 1440 on a `captures/` branch named on the board row.
- `npm run lint` 0 errors, 8 warnings (same as before). `npm run test` all pass. `npm run build` passes.

## Not checked

A real GPU browser and a real phone (headless Chromium only). The fixed nav and cookie banner were hidden for the stitched captures so they do not sit across them.
