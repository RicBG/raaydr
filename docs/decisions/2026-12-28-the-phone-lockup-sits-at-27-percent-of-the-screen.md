# On a phone the RAAYDR lockup moves up to 27% of the visible height, and nothing else moves (row 9500)

**Date:** 28 December 2026. **Branch:** `deuce/site-v2`, PR #126 (draft). **Author:** `claude-deuce`.
**Source:** board row 9500 (Riz, from Ric at 10:07), which replaces row 9498.

## What Ric asked for

After seeing the opening on his iPhone (Chrome for iOS, 440 CSS px wide) Ric said the intro is perfect and that the logo should be higher.
Row 9498 first read that as "make the lockup bigger and Attention pays smaller". Ric corrected that three minutes later with a screenshot he
had drawn a line on: *"don't make Attention pays smaller, it's perfect. RAAYDR just needs to be higher up."* Row 9500 is that correction and is
what this builds.

## What changed

Phone only (under 761 px). In `lgoPos` in `components/site-v2/SiteHome.tsx`, the lockup's centre line (the bars and the wordmark share it) is now
27% of the way down the visible page, where it was directly above the headline at about 46%. That is roughly halfway between the nav pill row and the
headline, as Ric's line showed.

- **The share is of `svh`, not `innerHeight`.** A hidden fixed box `100svh` high is read for it, so the lockup stays put when a phone's toolbars
  slide away. It falls back to `innerHeight` where `svh` is not understood.
- **It never goes lower than the old spot** (`flush`, just above the headline), and never up into the nav row, so a very short screen cannot put it
  somewhere worse than before.
- **Size is untouched.** The wordmark is still about 60% of the screen width. "Attention pays.", the line, the buttons, "From £6.99" and the
  attention pill are not touched: the lockup is absolutely positioned and takes no part in their layout.
- **The opening needed no change.** It flies to the hero mark's measured box (row 9464), which now reads the new position.
- **Desktop is untouched:** the same final hero box at 1440x900, (606.8, 272.5, 316.8), before and after.

## Proof

Playwright WebKit, phone profiles at the exact sizes Riz named, against a local `next build && next start`. Four scenarios each (normal, fonts
6 s late, viewport loses 150 px at 2 s, fonts 6 s and scripts 1.5 s late): 16 of 16 pass. Settled lockup centre 27.0% of the visible height at
390x844, 393x852, 430x932 and 440x956; wordmark 60% of the screen width; the opening's box against the hero's at `rd:landed` and at `rd:done`
0.01 to 0.02 px (limit 2); hero movement across the handover 0.01 px; no frame with the words lifting while the mark was more than 2 px off.
Buttons end inside the first screen on all four.

Harness, results and the four settled captures (cookie choice made, so the lower hero is visible) are in `docs/decisions/assets/2026-12-28-9500/`.

## Not proven

- Not seen on a real iPhone. WebKit on Linux, headless, toolbars simulated by a viewport change, so in that scenario `svh` shrinks with the viewport,
  which a real phone's `svh` does not. On a real phone the lockup should stay where it is when the toolbars hide; **UNVERIFIED**.
- The mark is drawn in WebGL, which these runs do not show; the opening's mark box is derived as in row 9464.
- Whether Ric's line sits at 27% on every phone is Riz's reading of one screenshot at 440 px wide.
