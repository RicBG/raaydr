# How it works round 3: the switcher becomes four portrait tiles, the tastemaker slice shows its figure, artists sign up, the producer figure and the desktop dock (row 9576)

**Date:** 28 December 2026. **Branch:** `deuce/site-v2`, PR #126 (draft, not merged). **Author:** `claude-deuce`.
**Source:** board row 9576 (Riz, from Ric 14:47 and 15:04), fired by row 9586.

## What changed

1. **Switcher tiles (How it works only).** Ric loves the mechanism and said the pills "look a bit vibe coded". The mechanism, the roles, the keys and the
   panels are untouched. The look is the home page's Who it's for language: four portrait tiles in a row, each a cropped, keylined silhouette (s12, s06,
   s14, s08, the same four hard shadow keyline as the home page, in the audience colour) with the audience's name in Clash underneath, on the site's dot grain
   (the Radar filter). Rest: a dark tile, the figure and a hairline in its colour. Hover: the tile tints toward the colour and the figure grows 3%. Pressed:
   it settles. Focus visible: a 3px ring in the colour. Selected: the tile floods with its colour, the figure goes dark on it with no keyline (it would vanish),
   and the tile lifts 8px with a soft shadow in the colour. The stage under it is the same colour, so the selected tile reads as its tab. Phone: the four tiles
   scroll sideways and snap. About keeps its row 9573 pills.
2. **Receipt bar.** The tastemaker slice already carried the label "up to 10%" in the data, but a rule hid it. It is drawn on the slice now, wrapped onto two
   short lines ("up to" over "10%"), and the slice never goes under 48px. Measured at 390: slices 155, 48 and 103px wide, every label inside its slice.
   Nothing moved: 55, 10 and 35 are still read from `SPLIT`.
3. **Artists sign up.** Ric's ruling on row 9575. How it works artists step 1 is now "Sign up and upload", with the words Riz gave. The artists page
   button is "Sign up now" everywhere on it (hero, nav pill, join block) and the join block body no longer asks for "send your music". Tastemakers,
   producers and songwriters keep Apply. Two tests that pinned the old words were changed to pin the new ones.
4. **Menu producer figure.** `s14cap` is a looser crop than the other four figures, so at the same height his head read about 17% smaller (head 0.28 of
   figure height against 0.33 to 0.47, shoulders 0.36 against 0.44 to 0.65, measured off the alpha edge). He is scaled up 17% and dropped so his head top sits
   where the songwriter's does; the card's own edge cuts the extra body, as it cuts the others'. Side by side capture: `assets/2026-12-28-9576/menu-figures-1440.png`.
5. **Desktop dock.** The phone fix of row 9514 (the mark and the wordmark each fly to their own twin in the nav, read live every frame) now runs at every
   width. Desktop keeps its own range (42% of a screen) and ease. A second cause turned up on desktop: the hero lockup's own box moves with the page for
   the first few pixels of scroll (8px at 1440), so the start boxes read at load were stale by that much and the flight ended 8px short. The flight now takes
   off how far the lockup's parent box has moved since the boxes were read. The opening animation and the phone behaviour are not touched.

## Proof (Playwright Chromium on Linux, local `next build && next start`, every animation frame)

| | before (7e63156) | after |
| --- | --- | --- |
| desktop hand off jump, 1440x900 | 12.4 px down, 1.1 px taller | 0.00 px, 0 px |
| desktop hand off jump, 1920x1080 | 13.4 px down, 0.9 px shorter | 0.01 px, 0 px |
| phone hand off jump, 390x844 and 440x956 | 0.03 px (row 9514) | 0.01 px |

Last frames going up at 1440, top edge of the lockup in px, after: 29.8, 29.0, 28.3, 27.8, 27.5, 27.3, 27.1, 27.0, 27.0, then the nav logo at 27. Before: 17.5,
16.6, 16.0, 15.4, 15.1, 14.8, 14.7, 14.6, 14.6, then the nav logo at 27. Strip of the last frames: `assets/2026-12-28-9576/dock-last-frames-1440.png`.
Harness: `dock-desktop.js`, `dock-strip.js`, `captures.js` in the same folder.

## Not proven

- Chromium on Linux, not Safari and not a real device. Scrolling is stepped with `scrollTo`, not a real wheel or touch flick, so per frame speeds are indicative
  and the hand off number is the proof.
- The join form's artist route is NOT changed (see the report): it still files an application, because "sign up straight in" needs Codey's platform change
  (#1353, not applied).
- The phone dock was re-measured in Chromium at 390 and 440, not WebKit.
