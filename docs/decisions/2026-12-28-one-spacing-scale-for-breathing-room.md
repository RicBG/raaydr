# One spacing scale, and the places that sat too tight now read from it

**Date:** 28 December 2026. **Board:** row 9651 item C (Riz, from Ric at 18:49: "on a RAAYDR+ call to action the eyebrow sits too close to the first line", give everything breathing room, one scale, not one off fixes). **Branch:** `deuce/site-v2`, PR #126, not merged.

## What was decided

1. **The scale lives once, in `app/globals.css`:** `--sp-1` to `--sp-9` (4, 8, 12, 16, 24, 32, 48, 64, 96) and six named gaps that say what each is for, clamped between a phone and a wide screen: `--rh-eyebrow` (an eyebrow to a heading up to about 3rem, 16 to 24px), `--rh-eyebrow-lg` (to a display heading or page title, 24 to 36px), `--rh-head` (heading to its first paragraph), `--rh-cta` (last paragraph to its button), `--rh-label` (a field label to its control, 12px) and `--rh-card` (the inside of a card, 22 to 36px). `components/site-v2/row9651Spacing.test.ts` fails if a token goes missing, if an eyebrow is allowed under 16px from the line below it on a phone, or if the named places stop reading from the scale.
2. **Applied where it was measured tight**, not as a blanket override (a blanket rule would have moved the signed off opening, the phone hero and the How it works mechanism): the inner page head (`.ph2`, every inner page and all four legal pages), the sign up block (`.pj`, About, Help, How it works, Pulse), the Pulse sign up card and its call to action, the How it works panels, steps and cards, the form's field labels and the "I'm joining as" label (`WaitlistForm`), the legal page card, the Contact card text, and on the audience pages the "Do the maths" eyebrow, the cut card label, the producers' "owed" lines, the artists' proof label and bar. Section to section on the audience pages and How it works goes from `clamp(40px,6vw,80px)` to `clamp(48px,7vw,96px)`.
3. **Not touched:** the home opening, the phone hero (`#appb`, positioned in container units), and the How it works mechanism's own layout. Only spacing changes; no copy, colour or order.

## How the tight places were found

A script measured, on all 18 routes at 1440 and 390, the gap between every small uppercase mono label (192 of them) and the first text under it, through the rendered page rather than the markup. Before: eleven patterns under 16px, down to 2px (the artists proof label), 4px (every inner page's `// Eyebrow` over its 106px title, the sign up block's eyebrow over "Come in. Be a Day One.") and 8 to 10px (the Pulse sign up card, How it works panels). After: none of the eyebrow to heading gaps are under 14px on a phone, and the page heads, the sign up block and the form labels are 20px or more at 1440. What is left under 16px is the byline row on a Pulse post (labels in a wrapping row, not an eyebrow over a line) and numbers that animate in place (the artists hero figure).

## What was not done, and why

Everything else a spacing review could touch (every list, every table, every FAQ) was looked at only through the audit above, not row by row. If Ric finds a place still tight, the fix is one token on one rule, and that place is the next audit line.
