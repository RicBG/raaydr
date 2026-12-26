# Site v2 step 9 send-back: one Sign up pill under the nav, a floor on the film's alpha, the nav on the 1180px content width, and the live scale on the lower sections

**Date:** 26 December 2026. **Board:** rows 9127 (Riz's check of 9107) and 9120 (the step 9 report). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was wrong, and why

Riz opened step 9 against live and passed the proportions, then sent back two faults and answered two questions.

1. **A second "Sign up now" pill on the logo when scrolled on a phone.** Reproduced on a local build at 390: it was not a sticky call to action and not the logo flight. It was the page's own hero pill scrolling up *behind* the nav. The nav is fixed and transparent until a page turns its `bar` on, and both pages turned it on only over the dark sections (`fx`, `ex`, `end` on the audience pages; `how3`, `mq2`, `money`, `appb`, `end` on the home page). Over the pale or coloured hero and the About card nothing sat between the nav strip and the pill, so the pill showed through under the wordmark beside the nav's own pill.
   Measured before the fix with a sweep that scrolls every page in 25px steps and reports any in-page pill overlapping the logo while the bar is off: **6 to 10 overlapping positions on every one of the six pages at both 390 and 375**, including the home page and the later Join pills.
2. **A faint veil with an edge in the film card.** The stacked-alpha matte is not quite black where it should be empty (the key leaves a few levels of haze), so a very low alpha was drawn over the card's wash and stopped on a straight line where the canvas area ends.

## What was decided

- **The nav takes its bar while any of the page's own pills is in or about to enter its 80px strip** (`components/site-v2/pillsUnderNav.ts`, used by `AudienceV2` and `SiteHome`). The pill list is read once on mount; the check is a bounding rectangle per pill per frame and skips a pill that is hidden or faded out. It looks 56px early because the bar fades in over .3s and has to be solid before the pill reaches the logo (without the lead the 375 sweep still caught one scroll step per page). It applies at every width: a pill under the nav is wrong on a desktop too.
- **Alpha floor in the AlphaFilm shader:** `a = clamp((a - .06) / .88, 0., 1.)`, and the colour is multiplied by the new alpha so it stays premultiplied, exactly as Riz specified. 1.0 stays opaque, anything under 6 levels of haze becomes empty.
- **Q1, nav inset: yes.** The logo and the right hand links sit on the same 1180px content width as the copy on every page that uses `SiteNav`: `padding-inline: max(40px, calc((100% - 1180px) / 2))` from 701px up. The old 40px is the floor, so nothing moves until the viewport is wider than 1260px. The phone rule (`max-width: 700px`) is untouched.
- **Q2, lower sections: yes.** Details, the worked example, the power section and Join take the live numbers already used in the hero and About: section heading `clamp(2.25rem, 5.2vw, 4.25rem)` at line height .98 and tracking -.02em; body `clamp(1.05rem, 1.7vw, 1.25rem)` at 1.6 and 52ch; detail title `.pointTitle` `clamp(1.3rem, 2.2vw, 1.8rem)`; detail body `.pointBody` 16px; section padding `clamp(40px, 6vw, 80px)`; content held to 1180px. The rules are scoped to a new `.sv2u` class that only the five audience pages carry, because the home page also wears `.sv2a` and shares `#join` rules that nobody asked to change.

## Measured, 390 and 1440 (`/artists`; `/tastemakers` gave the same values)

| element | width | live | v2 before | v2 after |
| --- | --- | --- | --- | --- |
| Details heading | 390 / 1440 | 36 / 68px | 44 / 89.3px | 36 / 68px |
| Details item title | 390 / 1440 | 20.8 / 28.8px | 26 / 41.8px | 20.8 / 28.8px |
| Details item body | 390 / 1440 | 16 / 16px | 17 / 20.2px | 16 / 16px |
| Worked example heading | 390 / 1440 | 36 / 68px | 52 / 106.6px | 36 / 68px |
| Worked example body | 390 / 1440 | 16.8 / 20px | 18 / 21.6px | 16.8 / 20px |
| Worked example row figure | 390 / 1440 | no live twin | 38 / 66.2px | 30 / 51.8px |
| Worked example total | 390 / 1440 | no live twin | 60 / 109.4px | 48 / 80.6px |
| Join heading | 390 / 1440 | 36 / 68px | 42 / 86.4px | 32 / 56px |
| Join line | 390 / 1440 | 16.8 / 20px | 18 / 21.6px | 16.8 / 20px |
| section padding, top and sides (Details, worked example) | 390 | 40px | 90px / 20px | 40px / 20px |
| | 1440 | 80px | 144px / 49px | 80px / 130px |
| nav logo, left edge | 390 / 1440 | 20 / 130px | 20 / 40px | 20 / 130px |
| nav Sign up pill, right gap | 1440 | 130px | 40px | 130px |
| power section (`/for-listeners` only) heading, body, top padding | 390 | | | 36px, 16.8px, 40px |
| | 1440 | | | 68px, 20px, 80px |

The worked example's figures have no live twin because live has no worked example card; they were scaled by about the same ratio as the headline (a quarter off) and the card's own padding by a little less. The Join heading is a step under the live display size (32px rather than 36px at 390) because it is the "lg" variant. Power "before" was not measured (read from the CSS only).

## Options rejected

- **Hide the hero pill when it reaches the nav.** It would fix the one pill Riz saw and miss the About, Join and home ones; the sweep found all of them.
- **Always show the bar once scrolled.** On the home page it would put a bar across the opening film. The bar only appears when something would otherwise show through.
- **Scope the live scale with `.sv2a`.** The home page carries that class too, so its Join block would have shrunk without anybody asking.

## Evidence and what is NOT shown

- Sweep after the fix: all six pages at 390 and 375 clean, on a build confirmed to serve the new class (an earlier "clean" run was invalid because a stale server was still answering; it was caught by checking the class in the served HTML).
- `./scripts/verify.sh` ALL CHECKS PASSED, `npm run lint` 0 errors and 8 warnings (same as main), 305 tests pass.
- **The film veil is the one item not demonstrated.** On headless Chromium with software WebGL, the largest single-row step in a figure-free strip of the card is under 1 level on every page both before and after, and the before-after difference is under 1 level, so I could not reproduce the 3 to 6 level step Riz measured in his browser and cannot show the fix removing it. The shader change is applied as written and the check is Riz's, in a real GPU browser.
- Captures on the `captures/site-v2-step9b` branch.
