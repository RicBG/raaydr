# Site v2 step 3: Who it's for is four panels, the menu hangs from the nav, and the audience routes get their own chrome

- **Date:** 22 December 2026
- **Decided by:** `claude-deuce` under board rows 8824 and 8828 (Riz)
- **Related:** board rows 8789, 8803, 8818, 8820, 8822, 8826, 8827, branch `deuce/site-v2`, draft pull request 126, `deuce/site-v2-audience` (pull request 128), `2026-12-22-site-v2-step-2-the-card-rises-over-the-hero-and-the-home-page-uses-native-scroll.md`
- **Status:** DECIDED for step 3. Step 4 (calculator, clock chip and pill) adds its own record.

## The decision

1. **Who it's for is one component and one data file.** `WhoItsFor` draws markup and
   `whoPanels.ts` holds the words, colours and routes. Every per frame move (the circle reveal, the
   silhouette, the two giant rows, the card fading in) is one block in `SiteHome`'s `scene()`.
2. **Four panels, not five.** Producers and songwriters share one panel, one silhouette (s14) and
   one "See what you get", which goes to `/producers`. Listeners s12, artists s06, tastemakers s08.
   No other silhouette is used (row 8789). `/songwriters` is reached from the menu and from the
   producers page.
3. **The giant words never leave a gap** (Ric, 20 December, row 8712). Each row is the same word
   drawn eight times and is only ever moved left by less than one word (`whoRowShift`). Measured on
   the production build at 390, 760, 980, 1280, 1440, 1920 and 2560 wide, at 81 scroll points across
   the section: 1,570 row checks, no gap, at least 2,974px of word spare to the right of the screen.
   A unit test pins the maths.
4. **The second marquee** ("Attention pays // Your money follows your ears") is the same `Marquee`
   component as the first, moved by the same loop in `scene()`.
5. **The nav turns to ink over Who it's for** (`.lite`) and gets its dark bar over How it works and
   the second marquee (`.bar`), as the prototype does.
6. **The Who it's for menu hangs from the nav's own padding, not centred on its link.** The
   prototype centres the panel on the link, which sits at x 500 because "Inside RAAYDR" comes
   before it. That page is not on the site, so here the link sits at x 361 and a centred panel ran
   17px off the left edge at 1440. The panel is 40px from the left, 62px down (the bottom of the
   link), so the pointer never crosses a gap. If "Inside RAAYDR" arrives, the panel still fits.
7. **"See how it works" and "See the price" are back** under How it works, to `/#how3` and `/#join`
   until the pages they were drawn for exist (Riz, row 8824).
8. **The five audience routes get the home page's gates** (row 8828). One list,
   `lib/audiencePaths.ts`, read by the header gate in `Nav.tsx`, a new `AudienceGate` round the
   footer, and the curtain list in `lib/boot.ts`. `LENIS_OFF_ON` lists all six paths in the exact
   text `deuce/site-v2-audience` also uses, so the two branches join with no conflict there. A test
   fails if the lists disagree.
9. **Names.** SiteNav's producer link goes to `/producers`, songwriter to `/songwriters`, Sign up
   now to the local `#join`. `lib/joined.ts` lands a producer or songwriter signup on `/producers`,
   and `public/llms.txt` lists both pages. `app/producers-songwriters` is untouched: it is the
   audience branch's.

## Why

The audience pages draw their own navigation and their own end, so the older header, footer and
curtain have to stand down on them. Doing that in the home branch's own files means the two
branches join without either one editing the other's.

## What was left out, and why

- **The attention clock chip and the "What artists earn" pill.** They point at the receipt and the
  calculator, and the clock needs the per section listening tally that the receipt prints. Neither
  target exists, so they come with step 4.
- **The footer on `/`.** The home page keeps the old footer until its own step; only the five
  audience routes hide it.

## What would reverse it

If the five audience pages were ever drawn without their own footer, `AudienceGate` goes. If
"Inside RAAYDR" comes back with a centred panel that fits, item 6 can return to the prototype's rule.
