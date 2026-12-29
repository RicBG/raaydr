# Site v2: the home headline paints at once and the opening plays over it

**Date:** 26 December 2026. **Board:** row 9322 (Riz's call on Ric's "whatever you think is best", from 9318 and 9314). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was wrong

On a phone the home page scored 61 with a largest contentful paint of about 10.6 seconds. The largest paint was the `<h1>` "Attention pays." It was in the served HTML, but `#hello .in` was `opacity: 0` until the opening's colour bloomed (`.lit`), and a browser does not count invisible text. So the page was "loaded" only after about 3 seconds of opening plus a 1.2 second fade, and on a slow phone much later. The opening `iframe` was also in the served HTML, so it loaded and ran alongside the first paint.

## What was decided

- **The headline, the line under it and the two buttons are visible from the first paint.** `#hello .in` is plain `opacity: 1`. Nothing waits for `.lit`.
- **The opening's `iframe` is not mounted until the hero has painted.** After two animation frames, and an idle moment (at most 800 ms later), `SiteHome` sets the opening to "play" and the iframe appears. The `rd:target` message is sent from the iframe's own `onLoad`.
- **The 9 second fail-safe starts when the opening starts**, not when the page mounts, so the later start cannot cut the opening short. It runs about 5 seconds, so there is room.
- **Reduced motion skips the opening entirely** (same path as `?skip` and a `#hash` link): no iframe, the hero and the page open at once.
- If the visitor has already scrolled in the moment before the opening would start, it is skipped.
- `opening.html`, its speed and its length are untouched.

## One visible change, and it is the point of the ruling

The signed-off opening hid the headline until the colour bloomed. Now the headline is on the black stage from the first frame, and the opening's bars and colour wash play over it. The bars are still drawn on a transparent canvas, so the headline can be seen behind them until the wash covers it. This is what row 9322 asked for ("in the HTML and painted on first load, underneath the opening"); it is not the same picture as before in the first three seconds, and Riz is asked to look at it. To go back, restore `#hello .in{opacity:0;transition:opacity 1.2s}` and `&.lit #hello .in{opacity:1}` in `site-v2.css`: the score goes back with it.

The opening also starts up to about a second after the page appears on a slow machine, instead of the moment the iframe element loads.

## Evidence

Local production build, Lighthouse 13.9.1 (row 9314 used 12), default mobile profile, swiftshader, **median of 5 runs**, before is an untouched build of `ee8b915`:

| | before | after |
| --- | --- | --- |
| performance | 61 | 92 |
| largest contentful paint | 10.6 s | 1.21 s |
| total blocking time | 534 ms | 321 ms |
| runs (score) | 60, 63, 58, 65, 61 | 91, 95, 93, 92, 92 |

Frames at 0.3, 0.9, 1.5, 2.2, 3.2, 5, 8 and 12 seconds at 390 and 1440, before and after, looked at side by side: after 12 seconds both are the same page, nav in, hero over the light, logo above the headline. The opening plays through to the hand over and sets `on`, `lit` and no iframe at 390 (checked by class state at 9.5 s). With reduced motion at 390 and 1440 there is no iframe and the page is open at 1.5 s.

`npm run lint` 0 errors, 9 warnings (same as the branch head before this change). `tsc` 0. `npm run test` 427 of 427. `npm run build` passes.

## Not checked

A real GPU or phone. The opening's own frames were not compared pixel for pixel, because its animation is timed from the moment it starts; they were looked at. The score is a software rendered local build, not field data.

## Next biggest cost

Total blocking time is still about 320 ms: the page chunk with GSAP and Lenis evaluating, and the Google Tag Manager and Facebook pixel tags. Nothing is done about it here; the target is met.
