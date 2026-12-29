# Site v2 step 2: the Who we are card rises over the hero, the hero is three screens, and the home page scrolls natively

- **Date:** 22 December 2026
- **Decided by:** `claude-deuce` under board row 8818 (Riz's answers to the row 8814 questions)
- **Related:** board rows 8803, 8812, 8814, 8818, branch `deuce/site-v2`, draft pull request 126, `2026-12-22-site-v2-hero-scene-is-one-engine-and-sections-are-components.md`
- **Status:** DECIDED for step 2. Step 3 adds its own record.

## The decision

1. **Three sections join the home page, each its own component.** `WhoWeAre` (`#blurb`), `Marquee`
   (`#mq1`, "Press play // Pay the artist") and `HowItWorks` (`#how3`). They draw markup only. Every
   per frame move (the card scaling and squaring its corners, the strips sliding, the three lines
   filling) is one branch in `SiteHome`'s `scene()` and one `classList` or `style` write, as step 1
   promised. No section holds state.
2. **The hero is three screens tall, not four.** Step 1 copied the prototype's `main #hello` rule
   (four screens) but the prototype page measures 2700px at 900 high, which is three, and the Who we
   are card is pulled up one screen over the end of it. With four, every line of the scroll ran a
   screen late. After the fix the hero, the card, the marquee and How it works start at the same
   scroll positions as the prototype at 1440 and 390 (1800, 2664, 3030 and 1688, 2696, 2894), and
   the two hero lines have the same opacity at 0.35, 0.8 and 1.6 screens.
3. **Lenis is off on `/`.** The scene is timed against the real scroll position and Lenis lags it
   by design. `LenisProvider` now reads the pathname and does nothing on `/`; every other page keeps
   it, and it turns on again when a link leaves the home page. Riz, row 8818 answer 3.
4. **Left out, each for the same reason: its target does not exist.** The prototype's "Why RAAYDR"
   link (`/why`, 404), and "See how it works" and "See the price" (`/how-it-works`, `/pricing`, both
   404). The attention clock chip and the "What artists earn" pill point at the receipt and the
   calculator, which are later steps, so they come with those.
5. **The calculator's three attention levels are named constants.** `SITE_ATTENTION_NOW_AND_THEN`
   10, `_REGULARLY` 30, `_ON_REPEAT` 60 in `lib/raaydrRates.ts`, with a test that the per fan
   figures floor to 35p, £1.06 and £2.13. `ATTENTION_DEFAULT` stays 20. Codey, row 8812.

## Why

A port is only as good as its timing. The first build looked right at the top and wrong two
seconds into the scroll, and nobody could say why until the section heights were measured against
the prototype's in the same browser at the same window size. The height of one section was the whole
of it.

## What would reverse it

If the home page ever returns to a smooth scroll, the scene's timings need re-tuning against it, not
the other way round.
