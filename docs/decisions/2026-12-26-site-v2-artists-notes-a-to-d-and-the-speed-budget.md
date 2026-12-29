# Site v2 /artists: the old type moment on the new background, no calculator, the promises on a tape inlay, and a speed budget (board row 9285)

Status: done on `deuce/site-v2`, PR #126 (draft, not merged).

## What Ric said (15:29, 26 December 2026, relayed on row 9285)

- A: "You didn't sign up to be a content creator": the old layout (commit `272f78c`) with the new background. "That's perfect." The pinboard goes.
- B: "Streams are not what pays": "a calculator feels wrong". No toggles. It is attention, not streams.
- C: "We put it in writing" still reads as AI design.
- D: "there's a lot of animation... make sure we're not killing speed."

## Decision

**A.** `ContentCreatorBeat` in `components/site-v2/audience/ArtistExtras.tsx` is the `272f78c` function again, and the `.sv2art #beat` rules that drew the pinboard (masking tape chores, the hand-written lines, the tape band) are deleted from `audience.css`. The new background is untouched: the section stays transparent over the fixed `PageSpectraNoise` layer (`.sv2a.sv2u.sv2art #beat{background:transparent}`), and a test reads the CSS to pin that.

**B.** `StreamsProof` is something you read. A play counter runs from 1 to 10,000 once, when the card scrolls into view, written straight to the element (no React state per frame) and stopping at 10,000. Under it, the listener's month is one bar, "All yours". The server renders the finished state (10,000), so reduced motion and no script both read it finished. Wording, from Riz's check on row 9285: "all of the artist money from their subscription goes to you". It is not "the lion's share", because the artist money is about 55% of the subscription after tax and fees (the `/for-listeners` receipt), not the whole of it. No pound figure and no control is in the section, and a test pins both.

**C.** The signed page is replaced on `/artists` by `TapeInlay` (`components/site-v2/shared/TapeInlay.tsx`): the four promises, word for word, as tracks A1 to A4 on the J-card of a RAAYDR tape, with "Side A" written on it in the tape's hand. Colours and type are the Day One tape's own, read from the platform tokens: spine `#B07C28` (`--tape-artist`), ink `#141210` (`--tape-script`), the cream of the label, Space Mono for the numbers, Reenie Beanie for the hand. The four stripes along the top are the four promises' own accent colours; that is the only thing added to the direction. `/tastemakers` keeps `WrittenPage` for its three points.

**D.** Rules, each with the mechanism that enforces it:

| rule | mechanism |
| --- | --- |
| at most one WebGL surface drawing at a time | `PageSpectraNoise` takes a `paused` prop (holds the loop and keeps the last frame, never rebuilds the context). `ArtistNoise` holds it while the hero (`#pw`) or RAAYDR+ (`#plus`) is on screen. The film and the dots already stop themselves off screen. |
| every animation loop paused off screen | `usePauseOffscreen` (in `audience/motion.ts`) sets `data-off` on each top level section while it is off screen; `site-v2.css` pauses every CSS animation inside. Used by `AudienceV2` and `SiteHome`. |
| reduced motion turns every loop off | one rule in `site-v2.css` under `.sv2`: every animation runs once, instantly, so every end state is still reached. |
| below the fold loads lazily | `loading="lazy" decoding="async"` on the images that are not in the first screen (Pocket, Who it's for, Calculator, footer, join band, producer covers). |

## Measured, 26 December 2026, local `next build && next start`, Lighthouse 12 default mobile and desktop settings, headless Chrome for Testing 159, swiftshader (no real GPU), single process, five runs per cell on mobile

Before is an untouched build of `4490515`; after is this branch.

| | before | after |
| --- | --- | --- |
| infinite CSS animations running, `/artists`, at the top / the calculator / the pledges / RAAYDR+ / the closing form | 65 / 65 / 65 / 65 / 65 | 0 / 56 / 56 / 0 / 3 |
| WebGL canvases drawing, `/artists`, at RAAYDR+ and the section above it | 2 (grain and dots) | 1 |
| WebGL canvases drawing, `/`, at eight scroll positions | 1 or 0 at every one | the same (already one at a time; not changed) |
| `/` mobile, bytes transferred | 2,288 KB | 1,778 KB |
| `/artists` mobile performance, median of 5 (runs) | 86 (84, 86, 86, 86, 89) | 84 (66, 83, 84, 88, 90) |
| `/` mobile performance, median of 5 | 61 | 61 |
| `/artists` mobile LCP / TBT, medians | 1.06 s / 446 ms | 1.06 s / 412 ms |
| `/` mobile LCP / TBT, medians | 11.96 s / 545 ms | 10.57 s / 540 ms |
| JS transferred (`/artists`, `/`) | 539 KB, 513 KB | 539 KB, 514 KB |

**What this does and does not show.** The mechanisms do what they say (the first three rows are counts, not scores). They do not move the mobile score: the differences in the performance rows are inside the run to run spread. **The 85 target on mobile is met on `/artists` only at its edge (medians 84 to 86) and is not met on `/`.**

## What costs the most (so the next pass aims at it)

1. **`/` mobile LCP is the `<h1>` "Attention pays."**, found by a PerformanceObserver under 4x CPU throttle. It is on screen only once the page script has run the opening (the `opening.html` iframe) and the scene has started. That is the whole 10 to 12 seconds, and it is a design choice (the opening), not an animation loop. Shortening or skipping the opening on a phone is Ric's call.
2. **Total blocking time, 400 to 550 ms on both pages:** script evaluation of the page's own chunk (about 230 KB transferred of which the audience page and its extras are a share) plus GSAP and Lenis, and the analytics tags (Google Tag Manager and the Facebook pixel, about 120 ms of main thread between them). Splitting the below the fold audience sections into dynamic imports would cut hydration cost but not the downloaded size, and was not done here.
3. Two oversized images: `grain-tile-alpha.png` (258 KB) and `flood.webp` (254 KB) are on every page.

## Not done

- No code splitting of below the fold sections (see 2).
- Home page canvases were not changed: measured at one at a time already.
- Not measured on a real GPU or a real phone.
