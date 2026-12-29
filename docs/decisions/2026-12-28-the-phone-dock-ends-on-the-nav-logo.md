# On a phone the hero lockup docks into the nav logo without a jump, sits at 32%, and the headline block rises 24px (row 9514)

**Date:** 28 December 2026. **Branch:** `deuce/site-v2`, PR #126 (draft). **Author:** `claude-deuce`.
**Source:** board row 9514 (Riz, from Ric at 10:54: "Almost there"), after row 9511.
**About:** On a phone the scrolling lockup now ends exactly on the nav logo's own mark and wordmark, the lockup sits at 32% of the screen, and the headline block is 24px higher.

## What Ric asked for

1. The lockup a touch lower, "a little closer to centre": 27% to 32% of `svh`.
2. The scroll up into the navigation: "that last frame, it jumps down. Make everything a little more smooth."
3. "Attention pays" up by about 24px, with the whole block (line, buttons, "From £6.99") moving together.

## Why the last frame jumped (measured, not guessed)

The hero lockup and the nav logo are not the same shape. The hero's mark is 44px beside a 264px wordmark; the nav's is 26px beside a 104px one. The
flight scaled the whole lockup by its WIDTH onto the nav logo's box, and read the nav's TOP edge as the target for the lockup's CENTRE line. So the
flight ended 13px too high with a mark about 30% too small, and the swap to the real nav logo then moved the mark, the word and the whole box at once.

Measured in WebKit at 440x956 and 390x844, every animation frame across the dock (before): at the hand off the visible logo moved **13.0 px down and
grew 6.2 px (440) or 5.3 px (390) taller in one frame**, and back up by the same amount on the way down.

## What changed

All phone only (under 761 px). Desktop keeps the whole lockup flight it always had.

- **`SiteHome.tsx`, the flight:** on a phone the mark and the wordmark each travel to the box of their own twin in the nav (`.lo .mk`, `.lo .wm img`),
  read with `getBoundingClientRect` on every frame, so a resize or a toolbar cannot leave an old number behind. Their start boxes are read in
  `lgoPos` with the transforms cleared. One easing drives both, so the last frame IS the nav logo and the swap changes nothing; scrolling back down
  runs the same path in reverse.
- **More smooth:** the travel is spread over half a screen of scroll instead of 42%, and the ease is a sine in place of a cubic (its fastest moment
  is about half). The fastest single frame fell from 17.7 to 8.9 px at 440x956, and from 15.2 to 7.6 px at 390x844.
- **`lgoPos`:** `svh * 0.27` becomes `svh * 0.32`.
- **`site-v2.css`:** on a phone `#hello .ft` is `bottom:104px` (was 80px). The headline, the line, the buttons and "From £6.99" are one box, so they move together.
  Both `.lgo .m` and `.lgo .w` get `transform-origin:0 0`.

## Proof (Playwright WebKit on Linux, local `next build && next start`)

| | before | after |
| --- | --- | --- |
| handoff jump at 440x956 | 13.0 px down, 6.2 px taller | 0.03 px, 0 px taller |
| handoff jump at 390x844 | 13.0 px down, 5.3 px taller | 0.05 px, 0 px taller |
| fastest single frame, 440x956 | 17.7 px | 8.9 px |
| fastest single frame, 390x844 | 15.2 px | 7.6 px |

Sampled every animation frame (about 16 ms), scrolling 0 to 60% of a screen and back in 70 steps. Settled lockup centre is 32.0% of the visible height at
390x844, 393x852, 430x932 and 440x956. Headline top moved from 474.1 to 450.1 (390), 586.1 to 562.1 (440); buttons end at 703 on 390x844 and 791 on 430x932, inside
the first screen. Clear air between the lockup's bottom and the headline's top: 158 px at 390x844 (was 224). The opening lands within 0.01 to 0.02 px of the hero's
box at `rd:landed` on all four phone sizes, in the normal and the toolbars scenarios, and the hero does not move across the handover (0.01 px).

Harness, results and the four settled captures are in `docs/decisions/assets/2026-12-28-9514/`.

## Not proven

- **Not seen on a real iPhone.** Scrolling is stepped with `scrollTo` once per frame, not a real touch flick: Playwright's WebKit has no touch scroll gesture here.
  A real flick has momentum that this does not reproduce, so the per-frame speeds are indicative, the hand off number is not.
- The mark is drawn in WebGL in the opening, which these runs do not show.
- Only the toolbars and normal scenarios were re-run for the opening, not the two font scenarios (the opening code is unchanged).
- The cubic ease was replaced by a sine and the range widened: if Ric finds it too slow, 0.5 in the flight is the one number to change.
