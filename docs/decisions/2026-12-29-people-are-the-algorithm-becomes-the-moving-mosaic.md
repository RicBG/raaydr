# People are the algorithm becomes the moving mosaic (row 10016)

**Brief:** `claude-chat` row 10016. Ric signed the design off on 29 December 2026 at 23:18: "Nah this is great let's do it". The spec is `docs/design/people-algorithm/locked.md` (LOCKED) and the approved page is `reference.html` beside it.

## What changed

The home page section `#people` was a plain two column block of words. It is now the four bar RAAYDR mark filled edge to edge with 24 short looping clips of people listening to music, with RAAYDR film grain on top. The heading, the paragraph and the "See the maths" link are word for word what they were, and the link still goes to `/#money`.

## Where

- `components/site-v2/PeopleAlgorithm.tsx`: the words and the order of the markup, heading then mosaic then copy.
- `components/site-v2/peopleMosaic.ts`: the bar sizes and tile order, copied from `locked.md`.
- `components/site-v2/PeopleMosaic.tsx`: the clips and the playback rules.
- `components/site-v2/home-lower.css`: layout, glow and the two grain layers, using the existing `/site-v2/img/grain.webp`.
- `public/site-v2/people/c0.mp4` to `c23.mp4` with a poster each, taken as delivered from `riz/people-algorithm-assets` (09c70c9). Not re graded, cropped or re encoded.
- `components/site-v2/row10016.test.ts`: pins the locked numbers, so a drift off the signed-off design fails a test.

## Calls made

1. **Both layouts are drawn and CSS shows one.** The phone set is 15 clips and the desktop set is 30, 45 elements in all, as the spec counts them. Each set is its own elements, so nothing moves parent on resize, and only the set that is showing is ever played.
2. **The switch is at 980px, not the 860px the old section used.** The desktop mosaic is 524px wide (four bars of 122 and three gaps of 12). At 980 the left column is still about 380px, enough for the copy, so the copy is never under the mosaic at 1024, 1280 or 1440. Below 980 it is the phone order the reference draws: mosaic under the heading, copy below, centred. Between 640 and 979 the phone mosaic stays at its locked size, centred, because the spec has no larger phone mosaic and the clips are only 240 by 300.
3. **Phone bars may shrink, never grow.** Each bar is `flex: 0 1 76px`, so on a 360px phone (340px of bars does not fit in 320) the four bars narrow together rather than overflow. At 390 they are exactly the locked 76.
4. **Playback:** autoplay, muted, loop, playsinline, `preload="metadata"`, with `play()` retried on load, on the first touch or scroll, on `visibilitychange` and every 2 seconds while a showing clip is paused. An IntersectionObserver with a 120px margin pauses everything while the section is off screen. Under `prefers-reduced-motion: reduce` nothing plays, the clips sit on frame 0 and the posters show, and the grain stops drifting. Each clip starts at a different point in its loop, as the reference does, so the tiles are not in step.
5. **The mosaic is `aria-hidden`.** It is decoration with no words in it; the heading and the paragraph say it.

## Not done, and why

- No WebGL or canvas (row 9911), no View Transitions, no eyebrow. No clip was swapped, added or removed.
- Not run on a real phone in low power mode. The retry rules are the spec's and are written, but nobody here has seen a phone refuse autoplay. That is one for Riz's signed in check.

## Captures

`docs/decisions/assets/2026-12-29-10016/`: `people-390.png` (at 2x), `people-1024.png`, `people-1280.png`, `people-1440.png`, taken from a production build in Chromium with the cookie banner dismissed on 390 only. Measured at all four widths: no horizontal scroll, the copy box does not overlap any bar, and all 15 (phone) or 30 (desktop) showing clips report playing.
