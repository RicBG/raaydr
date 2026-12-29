# Ric's first pass on live raaydr.com, and a share card for every page (rows 9843, 9848, 9850)

- **Date:** 29 December 2026
- **Decided by:** Ric (the fixes, row 9843; the card design, "I approve", row 9850, 14:44); `claude-chat` for the calls the rows leave open
- **Related:** PR 137 (`deuce/youtube-socials`), board rows 9856, 9843, 9848, 9850; platform item 6 is in its own `raaydr-platform` PR
- **Status:** DECIDED. Part 1 below (items 1 to 5). Part 2 (share cards) is added by the same pull request.

## Part 1: Ric's first pass, items 1 to 5

### 1. The hero line breaks in the right place
`HELLO_FX` in `SiteHome.tsx` now reads **"Streaming is broken."** then, on the same scroll mechanism and the same timings, **"So we fixed it. Now everyone wins."** Only the break moved. Each sentence is its own block (`.sn`), because on a 390px phone the second line otherwise wrapped as "So we fixed / it. Now / everyone wins." and the full stop landed mid line.
*Call made:* the row says "three beats" and lists two things. I kept two scroll lines after the opening (the opening is the first beat) and put the two sentences of the second on a line each. If Ric meant three separate scroll beats, it is one more entry in `HELLO_FX`.

### 2. /artists dims its words until a row is reached, like the other four pages
Cause, measured with `getComputedStyle` on all five pages: `/artists` is the only page that draws its details list with `PlainSteps` (section `#fx:not(.tr)`), whose `dd` colour rule carries an id selector and so beat the dimmed state `.sv2a dl.sl.arm>div:not(.lit) dd`. Every row's words were already full from the start, while the number and underline did animate. The fix is the same dimmed colours at the same selector weight, in `audience.css`. No new component. `/for-listeners`, `/producers`, `/songwriters` and `/tastemakers` go through `TapeRows` (`.tr`), which never had the clash: checked, all four dim to `rgba(220,216,226,.34)` before a row is reached.

### 3. YouTube in the header, and "Are you on it already?"
The header, footer and Contact page already read YouTube from `lib/socials.ts` on this branch (row 9832). So item 3 is the question line. It is added over the links in the Follow block of the footer, which is the block the home page has (there is no "Follow the build" block on the home page itself, the footer's Follow RAAYDR is it), and over the buttons in About's "Follow the build". Copy: "Are you on it already?", sentence case, no dashes.
*Noted for Riz:* the header icons are hidden at 1280px and under (`#nav .so`, existing rule), and the open menu has no social icons at all. On a 1280 laptop the header shows no YouTube icon, as it shows no other icon.

### 4. Desktop page transition
Before: two plain fades (200ms out, 320ms in) that crossed through a dip. The browser's own `plus-lighter` blend also added the two pages together. Now: one reveal. The page being left eases up and back (2.5%, 0.985) and dims to .35; the new page is revealed from the bottom edge upward with `clip-path` and rises 28px into place; `mix-blend-mode: normal`. 400ms, one curve. Composited properties only, no filter, no blur. Phones are untouched (`RouteTransition` still gives them `default="none"`, and `PageArrival` is the phone fade), and reduced motion still turns it off.
**Web Vitals, `next start`, headless Chromium, median of 5 cold loads, before then after** (files in `docs/decisions/assets/2026-12-29-9843/`):

| | LCP | CLS | long task time over 50ms |
| --- | --- | --- | --- |
| 1440, /about | 180 to 152 ms | 0.0001 to 0.0001 | 2 to 0 ms |
| 1440, /artists | 180 to 160 ms | 0.0001 to 0.0001 | 10 to 8 ms |
| 390, /about | 132 to 116 ms | 0 to 0 | 0 to 0 ms |
| 390, /artists | 160 to 148 ms | 0 to 0 | 3 to 5 ms |

A client side change /about to /artists at 1440 finishes its view transition in about 670ms (was about 600ms, the extra is 400ms against 320ms of animation); long task time during it fell from 14ms to 2ms; at 390 there is no view transition and the figures are identical. First load numbers do not move because a view transition only runs on a client side page change. This is a software rendered headless browser, so absolute times are not a phone's or a laptop's; the before and after are the same machine.

### 5. The specks round the moving logo on a cold first load: NOT REPRODUCED, nothing changed
Tried: a fresh browser context for every run (empty cache, `Network.setCacheDisabled`), 1440 by 900, `Page.startScreencast` at every frame (about 215 frames over 9 seconds), two runs, then a frame by frame scan of 1.5 to 4.5 seconds for isolated bright components outside the main shapes, and contact sheets of the stretch from bars to wordmark. Every isolated bright component found was a single pixel of the film grain at the edge of the colour wash, which is the designed grain, not an artefact. I saw no stray draw at the first frame of the canvas. The software GL path may simply not show it (it was seen on a cold load on a real machine and not on reload). Per the row, no fix was guessed. `public/site-v2/opening.html` is the prototype's own file and was not touched. To catch it, a recording from Ric's machine on a cold load would be needed.

### 6. app.raaydr.com way back and sign-up doors
In `raaydr-platform`, not here. Own pull request after checking Sonic's #1367.

## Options rejected
- **Naming the nav as its own view transition group** so it holds still while the page changes: its `backdrop-filter` would not survive being lifted out of the page snapshot, and pages without that nav would flash it in. The reveal is enough.
- **A blur or scale-and-blur transition**: costs a filter on a full size snapshot, which is the cost row 9736 found on phones.
- **Guessing a fix for the logo specks** (clearing the buffer, delaying the first draw): the row asks for evidence first, and a change to the opening's own file could cost the opening that Ric signed off.
