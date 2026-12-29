# The opening lands on the hero's measured mark, and on a phone the words wait for it (row 9464)

**Date:** 28 December 2026. **Branch:** `deuce/site-v2`, PR #126 (draft). **Author:** `claude-deuce`.
**Source:** board row 9464 (Riz, from Ric's screen recording of a first visit on an iPhone, Chrome for iOS, 440 CSS px wide).

## What Ric saw

Four frames, one second apart: the opening's last wordmark sits near the centre at about 78% of the hero mark's width, the hero words
(headline, line, buttons) fade in UNDER it so both are on screen together, then the mark flies to the bigger hero size and slightly up.
"On mobile the logo is still off."

## What was actually wrong

Measured in Playwright WebKit on iPhone 15 Pro Max (430x932), iPhone 15 (393x852) and 440x956, against a local `next build && next start`,
on the head before this change (82b3007):

1. **The words came in at the colour bloom, not when the mark had landed.** The opening holds its lockup at the centre at 0.9 of its
   size (196.2 px wide at these widths, against a hero wordmark of 258 to 264 px: 74 to 78%) while the colour blooms, and flies to the
   hero about a second later. `#cv` (the black cover over the hero words) lifted with `.lit`, which is the bloom. So for 5 to 14 frames per
   run the words were showing with the mark still holding small at the centre. That is exactly Ric's frame, and it was on every profile.
2. **The target went stale.** The page told the opening where to land when the iframe loaded and when the first layout and
   `document.fonts.ready` ran. `fonts.ready` resolves at once when nothing has started loading, so a font arriving later moved the headline
   (51 px in the throttled run) and the mark with it, and the opening kept the old box. After the piece had finished nothing redrew it
   either, so a late target did nothing. With the hero font held back 6 s the opening ended 51 px from the hero and the mark snapped up.
3. **A resize inside the iframe restarted the whole opening** (`set()` calls `play()`). A phone's toolbars sliding in or out while it
   plays would restart it: in the toolbars run the opening finished about 2 s late.

What I could NOT reproduce is the headless "ends at 78% size" at the very end: in headless WebKit the final box always matched the hero.
Riz's 9404 captures said zero offset for the same reason. The cause of Ric's frame is 1 above; 2 and 3 are what a real phone's toolbars and
slower font loading add. I have not seen a real iPhone.

## What changed

- **`SiteHome.tsx`: the target is read from the real hero and re-sent whenever it moves.** `sendTarget` reads
  `getBoundingClientRect` of the hero wordmark and mark and posts it only when it differs from what was last sent. It runs from
  `lgoPos`, from a once per frame watch while the opening plays (a signature of the viewport, the visual viewport, the headline's box and
  `document.fonts.status`; a change re-runs the layout), and in answer to the opening's own `rd:ready`. The two hero fonts are asked for
  at once so `fonts.ready` waits for them. While the opening plays a height only resize now re-lays out; once the page is open the old
  phone rule (toolbars do not re-lay it out) stands.
- **`opening.html`: three small additions.** It posts `rd:ready` when its listener is up, and `rd:landed` when the mark is on the target
  (the raw clock holds still for `DW` mid piece, so this is `END()` less 580 raw units; the mark lands about 27 ms before the piece ends).
  A target that arrives after the piece has finished redraws the last frame. A resize of an EMBEDDED opening resizes in place and no longer
  restarts it (it still restarts if the layout switches between phone and laptop). Assigning a canvas size is skipped when unchanged,
  because the target can now arrive more than twice. The standalone prototype behaviour is untouched.
- **`site-v2.css`: `#cv` lifts with `.land`, not `.lit`.** `.lit` (engine light) is still set at the bloom.
- **On a phone `.land` is added by `rd:landed`**, after fonts have settled (`settle`, capped at 2.5 s), and by the handover. The handover
  (`rd:done`) also waits for fonts, with a last `layout()` first, and the 9 s fail safe still calls `go` directly.
- **Above 760 px nothing changes.** `.land` is added at the bloom, as signed off ("desktop 1440 must stay as it is"). Measured old
  against new at 1440x900: the same final hero box (606.8, 272.5, 316.8), the cover starts lifting at 3.85 s against 3.93 s, and the
  landing gap is 0.01 px in both.

## Proof

`docs/decisions/assets/2026-12-28-9464/landing-check.js` (run it again; it needs the global Playwright). It records EVERY animation frame
in the page, takes a screenshot every 250 ms on its own loop, and snapshots the exact frame on `rd:landed` and on `rd:done`. It passes
when the word box and the mark box are within 2 px of the hero's at both, no frame has the cover lifting while the mark is more than 2 px
off, and the hero does not move between the opening's last settled frame and the first frame after it.

After (this change), 3 profiles by 4 scenarios, **12 of 12 pass**, box gap 0.01 to 0.02 px at landing and at done, hero movement across
the handover 0.01 px, no frame with words early:

| scenario | what it does |
| --- | --- |
| normal | as a first visit |
| slowfont | the font files arrive 6 s late |
| toolbars | the viewport loses 150 px of height at 2 s |
| slowboth | fonts 6 s late and scripts 1.5 s late |

Before (82b3007), same harness: **words early on every profile, 5 to 14 frames per run**; slowfont on 440x956: the hero moved 51.01 px
across the handover. Results are in `results/`, and `contact-sheet-before-440x956.jpg` against `contact-sheet-after-440x956.jpg` shows it:
before, frame 2 has "Attention pays." under the small centred wordmark; after, the words come in only once the mark has flown.

## Limits, stated

- **WebKit on Linux, software GL, headless.** Not Chrome for iOS, no real toolbars (they are simulated by a viewport change), no
  GPU. The opening draws the mark in WebGL, which these runs do not show, so the mark's box is taken from the opening's word box and the
  `dx` and `ms` it was given, which is what its own `geo()` uses; the hero's mark is measured independently. UNVERIFIED on a phone.
- **A font that arrives more than 2.5 s after the opening ends** still moves the headline and the mark together when it lands (the
  opening waits for fonts up to that cap, frozen on its last frame under the black cover). That is a late font shifting a page, not
  the mark landing wrong; it is not fixed here.
- The 1440 and wider run reports `framesWithWordsLiftingEarly` above zero by design (words at the bloom, as signed off).

## Not changed

The hero's own geometry, the 36% rule replacement of row 9147, the scroll flight, the Lighthouse changes of row 9430 (the cover is
still there, still under the opening, and the words are still painted from the first frame), and the 9 s fail safe.
