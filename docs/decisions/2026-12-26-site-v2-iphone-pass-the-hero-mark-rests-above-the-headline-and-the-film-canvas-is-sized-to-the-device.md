# Site v2 iPhone pass: the hero mark rests above the headline, a WebKit margin fault is gone, and the film canvas is sized to the device

**Date:** 26 December 2026. **Board:** row 9147 (carries row 9142). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was wrong, and why

Ric looked at the preview on his own iPhone (Chrome on iPhone, WebKit underneath) and sent two screenshots and a description of the film card.

1. **The home hero mark settled near the top, about 13% down, with a big gap above the headline.** Reproduced in Playwright WebKit (iPhone 13 profile, 390x664): the script set the mark at 232px and WebKit drew it at 86px. `#hello .lgo` is a zero height box that carries `top`, an older `bottom: calc(100% + 60px)` and `margin: auto`. With top and bottom both set and no room, WebKit shares the shortfall into the vertical auto margins (computed `-146px` top and bottom) and moves the box up 146px. Chromium computes 0. So the 36% rule of rows 9074 and 9084 was computing the right number and WebKit was moving the box after it. The target had also changed (Ric, 26 December 09:57).
2. **The film card.** Ric saw the figure bigger inside the card than in headless Chromium captures, and grey square corners behind the rounded corners.

## What was decided

- **`#hello .lgo` takes `margin: 0 auto`**, horizontal centring only. No change in Chromium, where the vertical margin was already 0.
- **New phone rest rule, replacing the 36% rule:** the wordmark is 60% of the screen width (234px at 390), the mark and wordmark are centred, and the bottom of the mark is 24px above the headline's own top. The headline's box is measured as `ft.offsetTop + h1.offsetTop`, which ignores transforms and does not depend on the viewport, so a browser toolbar cannot move it. The mark's height is read from its computed style, because `offsetHeight` is 0 until the SVG loads. Where the screen is too short, the mark scales to 55% before it moves. Desktop code path unchanged.
- **The flight to the nav starts only past 8px of real scroll on phones**, `(scrollY - 8) / (0.42 x height)`, continuous from 0. The resize handler already returns on a height-only change on a phone, so toolbars showing and hiding neither move the resting point nor start the flight.
- **The film canvas drawing buffer is the canvas's own CSS box times the device pixel ratio** (capped at 3), `gl.viewport` follows the drawing buffer after every resize and on every frame, and a `ResizeObserver` redraws. Before this the buffer was a fixed 432x768 and the viewport was set once. The canvas and the poster are the same CSS box, so the crop cannot differ between them.
- **The card clips with `clip-path: inset(0 round 24px)`** on the card and on the film box, in addition to `overflow: hidden` and the radius, so a composited canvas cannot paint outside the rounded corners in Safari.
- **The hidden source `<video>` keeps its real proportions** (216x768, the stacked frame is 432x1536) instead of a 1px box.

## What was and was not shown

- **Hero logo: shown, in WebKit.** At rest after the opening, mark bottom 270 against headline top 294 at 390x664, and 356 against 380 at 390x750 (24px each, identical in Chromium). A resize from 664 to 750 and back with no scroll left the wordmark at 227px both ways; scrollY 6 did nothing; the flight ran from 60px and arrived at the nav by about 280px.
- **Film card: NOT reproduced.** Playwright's WebKit here cannot decode H.264 or VP8 (`canPlayType` false, `readyState` 0), so the real iOS video upload path was not run. With a still frame standing in for the video, so the real shader, canvas sizing and clipping ran in WebKit at dpr 3, the picture matches the poster crop and all four corner pixels match the page colour before and after. In Chromium at dpr 3 with real H.264 the same. Neither a zoomed figure nor grey corners appeared in anything that could be run here. The changes above are the defences Riz named, applied without a reproduction. **Real iPhone Safari: UNVERIFIED.**
- **The figure is large in the card by design**: the picture is drawn 110% of the card width, 8% left and 4% up, so the head starts about a third of the way down and the neck runs off the bottom (the crop recorded in step 9). That is also what Ric described. If he wants it smaller it is the `width`, `left` and `top` on `.af-poster, .af-cv, .af-webm` in `audience.css`.

## What this does not cover

- The Sign up pill on the logo is row 9127, fixed in `3ec874b`. It was not re-run in WebKit here.
- Whether iOS's own video texture upload is right.
